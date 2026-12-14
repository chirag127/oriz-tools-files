// Small browser file helpers shared by the invoice and resume tools.
export { downloadBlob } from './download';

export function readAsDataURL(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the file.'));
    reader.readAsDataURL(file);
  });
}

export function readAsText(file: Blob): Promise<string> {
  return file.text();
}

/** Opens the print dialog. The print style sheets hide everything except the document. */
export function printPage(): void {
  window.print();
}

/** Makes an element a drop target for files. Returns a cleanup function. */
export function onDropZone(
  node: HTMLElement,
  onFiles: (files: File[]) => void,
  options: { dragClass?: string } = {},
): () => void {
  const cls = options.dragClass ?? 'drag';
  const over = (e: DragEvent) => {
    e.preventDefault();
    node.classList.add(cls);
  };
  const leave = () => node.classList.remove(cls);
  const drop = (e: DragEvent) => {
    e.preventDefault();
    node.classList.remove(cls);
    const files = Array.from(e.dataTransfer?.files ?? []);
    if (files.length > 0) onFiles(files);
  };
  node.addEventListener('dragover', over);
  node.addEventListener('dragleave', leave);
  node.addEventListener('drop', drop);
  return () => {
    node.removeEventListener('dragover', over);
    node.removeEventListener('dragleave', leave);
    node.removeEventListener('drop', drop);
  };
}
