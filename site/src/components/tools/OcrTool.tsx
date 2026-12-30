import { CopyIcon, DownloadIcon, FileTextIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { openPdfViewer } from '@/lib/browser-lazy';
import { downloadBytes } from '@/lib/download';
import { formatOcrText, hasOcrText, joinSearchablePages, OCR_LANGUAGES } from '@/lib/ocr';
import { OCR_WORKER_OPTIONS } from '@/lib/ocr-runtime';
import { isPdfFile, pluralize } from '@/lib/options';
import { baseName, describeFileError, formatBytes } from '@/lib/pdf-utils';
import { FileDrop, PrivacyLine, ToolMessages } from './shared';

export default function OcrTool() {
  const langId = useId();
  const outId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [lang, setLang] = useState('eng');
  const [text, setText] = useState('');
  const [searchable, setSearchable] = useState<Uint8Array | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  function pick(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    setError(null);
    setStatus(null);
    setText('');
    setSearchable(null);
    if (!isPdfFile(picked)) {
      setError('Choose a PDF file.');
      return;
    }
    setFile(picked);
  }

  async function run() {
    if (!file) return;
    setError(null);
    setBusy(true);
    setText('');
    setSearchable(null);
    setStatus('Loading the OCR engine...');
    let viewer: Awaited<ReturnType<typeof openPdfViewer>> | null = null;
    let worker: { terminate: () => Promise<unknown> } | null = null;
    try {
      const { createWorker } = await import('tesseract.js');
      const w = await createWorker(lang, 1, OCR_WORKER_OPTIONS);
      worker = w;
      viewer = await openPdfViewer(file);
      const pagesText: string[] = [];
      const pagePdfs: Uint8Array[] = [];
      for (let n = 1; n <= viewer.numPages; n += 1) {
        setStatus(`Reading page ${n} of ${viewer.numPages}...`);
        setProgress(Math.round(((n - 1) / viewer.numPages) * 100));
        const canvas = document.createElement('canvas');
        await viewer.renderPage(n, 2, canvas);
        const { data } = await w.recognize(canvas, {}, { text: true, pdf: true });
        pagesText.push(data.text ?? '');
        if (data.pdf) pagePdfs.push(new Uint8Array(data.pdf));
      }
      setText(formatOcrText(pagesText));
      if (pagePdfs.length === viewer.numPages) setSearchable(await joinSearchablePages(pagePdfs));
      setStatus(
        hasOcrText(pagesText)
          ? `Read ${pluralize(viewer.numPages, 'page')}.`
          : 'No text was found. Try a clearer scan or another language.',
      );
    } catch (err) {
      setError(describeFileError(err, file.name));
      setStatus(null);
    } finally {
      await viewer?.destroy().catch(() => undefined);
      await worker?.terminate().catch(() => undefined);
      setBusy(false);
      setProgress(null);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Copied the text.');
    } catch {
      setError('Your browser blocked copying. Select the text and copy it by hand.');
    }
  }

  return (
    <div className="space-y-6">
      <FileDrop
        accept="application/pdf,.pdf"
        disabled={busy}
        testId="ocr-input"
        label={file ? `Selected: ${file.name}` : 'Choose a scanned PDF or drop it here'}
        hint={file ? formatBytes(file.size) : 'One PDF file.'}
        onFiles={pick}
      />
      {file && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor={langId}>Language of the text</Label>
            <NativeSelect
              id={langId}
              className="w-full"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              {OCR_LANGUAGES.map((l) => (
                <NativeSelectOption key={l.code} value={l.code}>
                  {l.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          <div className="sm:col-span-2">
            <Button type="button" size="lg" disabled={busy} onClick={() => void run()}>
              <FileTextIcon aria-hidden="true" />
              {busy ? 'Reading...' : 'Run OCR'}
            </Button>
          </div>
        </div>
      )}
      <ToolMessages error={error} status={status} progress={progress} />
      {text && (
        <div className="space-y-3">
          <Label htmlFor={outId}>Recognized text</Label>
          <textarea
            id={outId}
            readOnly
            value={text}
            rows={12}
            className="w-full rounded-md border bg-background p-3 font-mono text-sm"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => void copy()}>
              <CopyIcon aria-hidden="true" />
              Copy text
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                file &&
                downloadBytes(
                  new TextEncoder().encode(text),
                  `${baseName(file.name)}-ocr.txt`,
                  'text/plain;charset=utf-8',
                )
              }
            >
              <DownloadIcon aria-hidden="true" />
              Save TXT
            </Button>
            {searchable && (
              <Button
                type="button"
                onClick={() =>
                  file &&
                  downloadBytes(searchable, `${baseName(file.name)}-searchable.pdf`, 'application/pdf')
                }
              >
                <DownloadIcon aria-hidden="true" />
                Download searchable PDF
              </Button>
            )}
          </div>
        </div>
      )}
      <PrivacyLine />
    </div>
  );
}
