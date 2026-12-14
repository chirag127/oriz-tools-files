import { DownloadIcon, Undo2Icon } from 'lucide-react';
import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { openPdfViewer, type PdfViewer } from '@/lib/browser-lazy';
import { downloadBytes } from '@/lib/download';
import { isPdfFile } from '@/lib/options';
import { type RedactedPage, redactPdfBytes } from '@/lib/pdf-ops-lazy';
import { baseName, describeFileError, formatBytes } from '@/lib/pdf-utils';
import { FileDrop, PrivacyLine, ToolMessages } from './shared';

interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

const VIEW_SCALE = 1.2;
const EXPORT_SCALE = 2;

export default function RedactTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<PdfViewer | null>(null);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState(0);
  const [current, setCurrent] = useState(1);
  const [boxes, setBoxes] = useState<Record<number, Box[]>>({});
  const [drag, setDrag] = useState<Box | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      void viewerRef.current?.destroy();
    };
  }, []);

  useEffect(() => {
    const viewer = viewerRef.current;
    const canvas = canvasRef.current;
    if (!viewer || !canvas || pages === 0) return;
    let cancelled = false;
    viewer
      .renderPage(current, VIEW_SCALE, canvas)
      .then(() => {
        if (!cancelled) setDims({ w: canvas.width, h: canvas.height });
      })
      .catch((err) => !cancelled && setError(describeFileError(err)));
    return () => {
      cancelled = true;
    };
  }, [current, pages]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: dims resizes the overlay canvas, which clears it, so repaint
  useEffect(() => {
    const overlay = overlayRef.current;
    const ctx = overlay?.getContext('2d');
    if (!overlay || !ctx) return;
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    ctx.fillStyle = '#000000';
    for (const b of boxes[current] ?? []) ctx.fillRect(b.x, b.y, b.w, b.h);
    if (drag) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(drag.x, drag.y, drag.w, drag.h);
    }
  }, [boxes, drag, current, dims]);

  async function pick(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    setError(null);
    setStatus(null);
    if (!isPdfFile(picked)) {
      setError('Choose a PDF file.');
      return;
    }
    try {
      await viewerRef.current?.destroy();
      const viewer = await openPdfViewer(picked);
      viewerRef.current = viewer;
      setFile(picked);
      setBoxes({});
      setCurrent(1);
      setPages(viewer.numPages);
      setStatus('Drag over anything private to draw a black box.');
    } catch (err) {
      setFile(null);
      setPages(0);
      setError(describeFileError(err, picked.name));
    }
  }

  function point(e: PointerEvent<HTMLCanvasElement>): { x: number; y: number } {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  const start = useRef<{ x: number; y: number } | null>(null);

  function onDown(e: PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = point(e);
  }
  function onMove(e: PointerEvent<HTMLCanvasElement>) {
    const s = start.current;
    if (!s) return;
    const p = point(e);
    setDrag({ x: Math.min(s.x, p.x), y: Math.min(s.y, p.y), w: Math.abs(p.x - s.x), h: Math.abs(p.y - s.y) });
  }
  function onUp() {
    start.current = null;
    if (drag && drag.w > 3 && drag.h > 3) {
      const box = drag;
      setBoxes((prev) => ({ ...prev, [current]: [...(prev[current] ?? []), box] }));
    }
    setDrag(null);
  }

  function undo() {
    setBoxes((prev) => ({ ...prev, [current]: (prev[current] ?? []).slice(0, -1) }));
  }

  const total = Object.values(boxes).reduce((n, list) => n + list.length, 0);

  async function run() {
    const viewer = viewerRef.current;
    if (!file || !viewer) return;
    setError(null);
    setBusy(true);
    setStatus('Flattening the redacted pages in your browser...');
    try {
      const redacted: RedactedPage[] = [];
      for (const [key, list] of Object.entries(boxes)) {
        if (list.length === 0) continue;
        const page = Number(key);
        const canvas = document.createElement('canvas');
        await viewer.renderPage(page, EXPORT_SCALE, canvas);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not open a 2D canvas in this browser.');
        ctx.fillStyle = '#000000';
        const k = EXPORT_SCALE / VIEW_SCALE;
        for (const b of list) ctx.fillRect(b.x * k, b.y * k, b.w * k, b.h * k);
        const blob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Could not encode the page.'))),
            'image/png',
          ),
        );
        redacted.push({ page, png: new Uint8Array(await blob.arrayBuffer()) });
      }
      const out = await redactPdfBytes(new Uint8Array(await file.arrayBuffer()), redacted);
      const name = `${baseName(file.name)}-redacted.pdf`;
      downloadBytes(out, name, 'application/pdf');
      setStatus(`Saved ${name} (${formatBytes(out.byteLength)}).`);
    } catch (err) {
      setError(describeFileError(err, file.name));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <FileDrop
        accept="application/pdf,.pdf"
        disabled={busy}
        testId="redact-input"
        label={file ? `Selected: ${file.name}` : 'Choose a PDF or drop it here'}
        hint={file ? `${pages} pages · ${formatBytes(file.size)}` : 'One PDF file.'}
        onFiles={(f) => void pick(f)}
      />
      {file && pages > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={current <= 1}
              onClick={() => setCurrent(current - 1)}
            >
              Previous
            </Button>
            <span className="text-sm" aria-live="polite">
              Page {current} of {pages}
            </span>
            <Button
              type="button"
              variant="outline"
              disabled={current >= pages}
              onClick={() => setCurrent(current + 1)}
            >
              Next
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={undo}
              disabled={(boxes[current] ?? []).length === 0}
            >
              <Undo2Icon aria-hidden="true" />
              Undo box
            </Button>
          </div>
          <div className="overflow-auto rounded-lg border bg-muted/40 p-2">
            <div className="relative mx-auto w-fit max-w-full">
              <canvas
                ref={canvasRef}
                data-testid="redact-canvas"
                aria-label={`Page ${current}`}
                className="block max-w-full bg-white"
              />
              <canvas
                ref={overlayRef}
                width={dims.w}
                height={dims.h}
                aria-label={`Page ${current}. Drag to draw a redaction box.`}
                className="absolute inset-0 size-full touch-none cursor-crosshair"
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
              />
            </div>
          </div>
          <Button type="button" size="lg" disabled={busy || total === 0} onClick={() => void run()}>
            <DownloadIcon aria-hidden="true" />
            {busy ? 'Working...' : `Apply ${total} ${total === 1 ? 'box' : 'boxes'} and download`}
          </Button>
        </div>
      )}
      <ToolMessages error={error} status={status} />
      <PrivacyLine />
    </div>
  );
}
