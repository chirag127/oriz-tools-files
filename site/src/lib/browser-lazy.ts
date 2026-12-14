// Lazy facade for browser.ts (pdf.js rendering and image helpers): keeps it out of the initial page JS.
export type {
  ExtractedText,
  NormalizedPdfImage,
  PdfViewer,
  RasterCompressOptions,
  RenderedPdfPage,
  RenderPdfOptions,
} from './browser';

export const canvasToBlob: typeof import('./browser').canvasToBlob = (...args) =>
  import('./browser').then((m) => (m.canvasToBlob as (...a: unknown[]) => never)(...args));
export const normalizeImageForPdf: typeof import('./browser').normalizeImageForPdf = (...args) =>
  import('./browser').then((m) => (m.normalizeImageForPdf as (...a: unknown[]) => never)(...args));
export const renderPdfPagesToImages: typeof import('./browser').renderPdfPagesToImages = (...args) =>
  import('./browser').then((m) => (m.renderPdfPagesToImages as (...a: unknown[]) => never)(...args));
export const compressPdfRasterBytes: typeof import('./browser').compressPdfRasterBytes = (...args) =>
  import('./browser').then((m) => (m.compressPdfRasterBytes as (...a: unknown[]) => never)(...args));
export const extractPdfText: typeof import('./browser').extractPdfText = (...args) =>
  import('./browser').then((m) => (m.extractPdfText as (...a: unknown[]) => never)(...args));
export const openPdfViewer: typeof import('./browser').openPdfViewer = (...args) =>
  import('./browser').then((m) => (m.openPdfViewer as (...a: unknown[]) => never)(...args));
