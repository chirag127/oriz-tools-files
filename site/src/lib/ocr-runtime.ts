import type { WorkerOptions } from 'tesseract.js';

const ROOT = '/tools/files/ocr/tesseract-7.0.0';

// A separate cache namespace avoids reusing the former unversioned CDN data.
export const OCR_WORKER_OPTIONS: Partial<WorkerOptions> = {
  workerPath: `${ROOT}/worker.min.js`,
  corePath: `${ROOT}/core`,
  langPath: `${ROOT}/lang`,
  cachePath: 'oriz-files-tesseract-7.0.0-data-1.0.0-best-int',
  workerBlobURL: false,
  gzip: true,
  legacyCore: false,
  legacyLang: false,
};
