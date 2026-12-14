// Pure helpers for the OCR tool. The recognition itself runs in tesseract.js inside the browser.
import { mergePdfBytes } from './pdf-ops-lazy';

export const OCR_LANGUAGES: readonly { readonly code: string; readonly label: string }[] = [
  { code: 'eng', label: 'English' },
  { code: 'hin', label: 'Hindi' },
  { code: 'spa', label: 'Spanish' },
  { code: 'fra', label: 'French' },
  { code: 'deu', label: 'German' },
  { code: 'por', label: 'Portuguese' },
  { code: 'ita', label: 'Italian' },
  { code: 'tam', label: 'Tamil' },
  { code: 'ben', label: 'Bengali' },
];

/** Joins the text of each page under a "--- Page n ---" heading. */
export function formatOcrText(pages: readonly string[]): string {
  return pages.map((text, i) => `--- Page ${i + 1} ---\n${text.trim()}`).join('\n\n');
}

/** True when OCR found at least one visible character. */
export function hasOcrText(pages: readonly string[]): boolean {
  return pages.some((p) => /\S/.test(p));
}

/** Joins one-page searchable PDFs (one per scanned page) into a single PDF. */
export async function joinSearchablePages(pagePdfs: readonly Uint8Array[]): Promise<Uint8Array> {
  if (pagePdfs.length === 0) throw new Error('No pages were read.');
  if (pagePdfs.length === 1) return pagePdfs[0] as Uint8Array;
  return mergePdfBytes(pagePdfs);
}
