import { DownloadIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { downloadBytes } from '@/lib/download';
import { isPdfFile, pluralize } from '@/lib/options';
import { getPdfPageCount, type OrganizeAction, organizePdfBytes } from '@/lib/pdf-ops-lazy';
import { baseName, describeFileError, formatBytes, parsePageRanges } from '@/lib/pdf-utils';
import { FileDrop, PrivacyLine, ToolMessages } from './shared';

const HINTS: Record<OrganizeAction, [string, string]> = {
  reorder: ['New page order (list every page once)', 'For example 3, 1, 2'],
  delete: ['Pages to delete', 'For example 2, 5-7'],
  keep: ['Pages to keep', 'For example 1-3, 6'],
};

export default function OrganizeTool() {
  const actionId = useId();
  const pagesId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [count, setCount] = useState(0);
  const [action, setAction] = useState<OrganizeAction>('reorder');
  const [pagesText, setPagesText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  function reversed(n: number): string {
    return Array.from({ length: n }, (_, i) => n - i).join(', ');
  }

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
      const n = await getPdfPageCount(new Uint8Array(await picked.arrayBuffer()));
      setFile(picked);
      setCount(n);
      setPagesText(action === 'reorder' ? reversed(n) : '');
      setStatus(`${picked.name} has ${pluralize(n, 'page')}.`);
    } catch (err) {
      setFile(null);
      setError(describeFileError(err, picked.name));
    }
  }

  function changeAction(next: OrganizeAction) {
    setAction(next);
    setPagesText(next === 'reorder' && count > 0 ? reversed(count) : '');
  }

  async function run() {
    if (!file) return;
    setError(null);
    const parsed = parsePageRanges(pagesText, count);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    setBusy(true);
    setStatus('Working in your browser...');
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const out = await organizePdfBytes(bytes, action, parsed.groups.flat());
      const name = `${baseName(file.name)}-${action}.pdf`;
      downloadBytes(out, name, 'application/pdf');
      setStatus(`Saved ${name} (${formatBytes(out.byteLength)}).`);
    } catch (err) {
      setError(describeFileError(err, file.name));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  const [label, hint] = HINTS[action];
  return (
    <div className="space-y-6">
      <FileDrop
        accept="application/pdf,.pdf"
        disabled={busy}
        testId="organize-input"
        label={file ? `Selected: ${file.name}` : 'Choose a PDF or drop it here'}
        hint={file ? `${pluralize(count, 'page')} · ${formatBytes(file.size)}` : 'One PDF file.'}
        onFiles={(f) => void pick(f)}
      />
      {file && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor={actionId}>Action</Label>
            <NativeSelect
              id={actionId}
              className="w-full"
              value={action}
              onChange={(e) => changeAction(e.target.value as OrganizeAction)}
            >
              <NativeSelectOption value="reorder">Reorder pages</NativeSelectOption>
              <NativeSelectOption value="delete">Delete pages</NativeSelectOption>
              <NativeSelectOption value="keep">Keep only some pages</NativeSelectOption>
            </NativeSelect>
          </div>
          <div className="grid gap-2">
            <Label htmlFor={pagesId}>{label}</Label>
            <Input
              id={pagesId}
              value={pagesText}
              placeholder={hint}
              onChange={(e) => setPagesText(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="button" size="lg" disabled={busy} onClick={() => void run()}>
              <DownloadIcon aria-hidden="true" />
              {busy ? 'Working...' : 'Save new PDF'}
            </Button>
          </div>
        </div>
      )}
      <ToolMessages error={error} status={status} />
      <PrivacyLine />
    </div>
  );
}
