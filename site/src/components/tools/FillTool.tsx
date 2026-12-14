import { DownloadIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { downloadBytes } from '@/lib/download';
import { isPdfFile, pluralize } from '@/lib/options';
import { type FormFieldInfo, fillFormBytes, listFormFields } from '@/lib/pdf-ops-lazy';
import { baseName, describeFileError, formatBytes } from '@/lib/pdf-utils';
import { FileDrop, PrivacyLine, ToolMessages } from './shared';

export default function FillTool() {
  const baseId = useId();
  const flattenId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [fields, setFields] = useState<FormFieldInfo[]>([]);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [flatten, setFlatten] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function pick(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    setError(null);
    setStatus(null);
    setFields([]);
    if (!isPdfFile(picked)) {
      setError('Choose a PDF file.');
      return;
    }
    try {
      const list = (await listFormFields(new Uint8Array(await picked.arrayBuffer()))).filter(
        (f) => f.kind !== 'other',
      );
      setFile(picked);
      setFields(list);
      setValues(Object.fromEntries(list.map((f) => [f.name, f.value])));
      setStatus(
        list.length === 0
          ? 'This PDF has no fillable fields.'
          : `Found ${pluralize(list.length, 'fillable field')}.`,
      );
    } catch (err) {
      setFile(null);
      setError(describeFileError(err, picked.name));
    }
  }

  async function run() {
    if (!file) return;
    setError(null);
    setBusy(true);
    setStatus('Working in your browser...');
    try {
      const out = await fillFormBytes(new Uint8Array(await file.arrayBuffer()), values, flatten);
      const name = `${baseName(file.name)}-filled.pdf`;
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
        testId="fill-input"
        label={file ? `Selected: ${file.name}` : 'Choose a fillable PDF or drop it here'}
        hint={file ? formatBytes(file.size) : 'One PDF form.'}
        onFiles={(f) => void pick(f)}
      />
      {file && fields.length > 0 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f, i) => {
              const id = `${baseId}-${i}`;
              const v = values[f.name];
              if (f.kind === 'checkbox') {
                return (
                  <label key={f.name} htmlFor={id} className="flex items-center gap-2 text-sm font-medium">
                    <input
                      id={id}
                      type="checkbox"
                      checked={v === true}
                      onChange={(e) => setValues({ ...values, [f.name]: e.target.checked })}
                    />
                    {f.name}
                  </label>
                );
              }
              return (
                <div key={f.name} className="grid gap-2">
                  <Label htmlFor={id}>{f.name}</Label>
                  {f.kind === 'dropdown' || f.kind === 'radio' ? (
                    <NativeSelect
                      id={id}
                      className="w-full"
                      value={String(v ?? '')}
                      onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                    >
                      <NativeSelectOption value="">(none)</NativeSelectOption>
                      {f.options.map((o) => (
                        <NativeSelectOption key={o} value={o}>
                          {o}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  ) : (
                    <Input
                      id={id}
                      value={String(v ?? '')}
                      onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <label htmlFor={flattenId} className="flex items-center gap-2 text-sm">
            <input
              id={flattenId}
              type="checkbox"
              checked={flatten}
              onChange={(e) => setFlatten(e.target.checked)}
            />
            Flatten the form so it can no longer be edited
          </label>
          <Button type="button" size="lg" disabled={busy} onClick={() => void run()}>
            <DownloadIcon aria-hidden="true" />
            {busy ? 'Working...' : 'Save filled PDF'}
          </Button>
        </div>
      )}
      <ToolMessages error={error} status={status} />
      <PrivacyLine />
    </div>
  );
}
