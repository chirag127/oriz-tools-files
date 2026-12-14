// Lazy facade for pdf-ops: keeps the pdf-ops chunk out of the initial page JS (speed budget).
// Each call loads the real module on first use. Types are erased at build time.
export type {
  CompressLosslessOptions,
  FormFieldInfo,
  FormFieldKind,
  OrganizeAction,
  PdfImageInput,
  PdfMetadata,
  PdfPageSizeMode,
  RedactedPage,
  SignOptions,
  SignPosition,
  StampPosition,
  ZipEntryInput,
} from './pdf-ops';

export const getPdfPageCount: typeof import('./pdf-ops').getPdfPageCount = (...args) =>
  import('./pdf-ops').then((m) => (m.getPdfPageCount as (...a: unknown[]) => never)(...args));
export const mergePdfBytes: typeof import('./pdf-ops').mergePdfBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.mergePdfBytes as (...a: unknown[]) => never)(...args));
export const splitPdfBytes: typeof import('./pdf-ops').splitPdfBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.splitPdfBytes as (...a: unknown[]) => never)(...args));
export const compressPdfLosslessBytes: typeof import('./pdf-ops').compressPdfLosslessBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.compressPdfLosslessBytes as (...a: unknown[]) => never)(...args));
export const imagesToPdfBytes: typeof import('./pdf-ops').imagesToPdfBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.imagesToPdfBytes as (...a: unknown[]) => never)(...args));
export const createZipBytes: typeof import('./pdf-ops').createZipBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.createZipBytes as (...a: unknown[]) => never)(...args));
export const rotatePdfBytes: typeof import('./pdf-ops').rotatePdfBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.rotatePdfBytes as (...a: unknown[]) => never)(...args));
export const keepPagesBytes: typeof import('./pdf-ops').keepPagesBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.keepPagesBytes as (...a: unknown[]) => never)(...args));
export const addPageNumbersBytes: typeof import('./pdf-ops').addPageNumbersBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.addPageNumbersBytes as (...a: unknown[]) => never)(...args));
export const watermarkPdfBytes: typeof import('./pdf-ops').watermarkPdfBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.watermarkPdfBytes as (...a: unknown[]) => never)(...args));
export const protectPdfBytes: typeof import('./pdf-ops').protectPdfBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.protectPdfBytes as (...a: unknown[]) => never)(...args));
export const unlockPdfBytes: typeof import('./pdf-ops').unlockPdfBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.unlockPdfBytes as (...a: unknown[]) => never)(...args));
export const readPdfMetadata: typeof import('./pdf-ops').readPdfMetadata = (...args) =>
  import('./pdf-ops').then((m) => (m.readPdfMetadata as (...a: unknown[]) => never)(...args));
export const writePdfMetadata: typeof import('./pdf-ops').writePdfMetadata = (...args) =>
  import('./pdf-ops').then((m) => (m.writePdfMetadata as (...a: unknown[]) => never)(...args));
export const signPdfBytes: typeof import('./pdf-ops').signPdfBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.signPdfBytes as (...a: unknown[]) => never)(...args));
export const organizePdfBytes: typeof import('./pdf-ops').organizePdfBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.organizePdfBytes as (...a: unknown[]) => never)(...args));
export const redactPdfBytes: typeof import('./pdf-ops').redactPdfBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.redactPdfBytes as (...a: unknown[]) => never)(...args));
export const listFormFields: typeof import('./pdf-ops').listFormFields = (...args) =>
  import('./pdf-ops').then((m) => (m.listFormFields as (...a: unknown[]) => never)(...args));
export const fillFormBytes: typeof import('./pdf-ops').fillFormBytes = (...args) =>
  import('./pdf-ops').then((m) => (m.fillFormBytes as (...a: unknown[]) => never)(...args));
