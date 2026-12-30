import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { OCR_LANGUAGES } from '../../src/lib/ocr';
import { OCR_WORKER_OPTIONS } from '../../src/lib/ocr-runtime';

describe('packaged OCR requests', () => {
  it('resolves worker and core requests locally from the mounted OCR page', () => {
    const page = 'https://oriz.in/tools/files/ocr-pdf/';
    for (const key of ['workerPath', 'corePath', 'langPath'] as const) {
      const value = OCR_WORKER_OPTIONS[key];
      expect(value).toBeTruthy();
      const url = new URL(value!, page);
      expect(url.origin).toBe('https://oriz.in');
      expect(url.pathname).toMatch(/^\/tools\/files\/ocr\/tesseract-7\.0\.0\//);
    }
    for (const variant of ['lstm', 'simd-lstm', 'relaxedsimd-lstm']) {
      const path = `${OCR_WORKER_OPTIONS.corePath}/tesseract-core-${variant}.wasm.js`;
      expect(existsSync(resolve('public', path.replace('/tools/files/', '')))).toBe(true);
    }
    expect(OCR_WORKER_OPTIONS.workerBlobURL).toBe(false);
    expect(OCR_WORKER_OPTIONS.legacyCore).toBe(false);
    expect(OCR_WORKER_OPTIONS.legacyLang).toBe(false);
  });

  it('serves every selectable language from the pinned gzip dataset without the old cache key', () => {
    expect(OCR_LANGUAGES.map(({ code }) => code)).toEqual(['eng', 'hin', 'spa', 'fra', 'deu', 'por', 'ita', 'tam', 'ben']);
    expect(OCR_WORKER_OPTIONS.cachePath).toBe('oriz-files-tesseract-7.0.0-data-1.0.0-best-int');
    expect(OCR_WORKER_OPTIONS.gzip).toBe(true);
    for (const { code } of OCR_LANGUAGES) {
      const path = `${OCR_WORKER_OPTIONS.langPath}/${code}.traineddata.gz`;
      const bytes = readFileSync(resolve('public', path.replace('/tools/files/', '')));
      expect([...bytes.subarray(0, 2)]).toEqual([31, 139]);
    }
  });
});
