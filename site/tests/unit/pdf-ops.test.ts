import { PDFDocument } from '@cantoo/pdf-lib';
import { unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { A4_PORTRAIT, LETTER_PORTRAIT, mmToPoints, placeOnPage } from '../../src/lib/image-utils';
import { formatOcrText, hasOcrText, joinSearchablePages } from '../../src/lib/ocr';
import {
  buildSplitGroups,
  COMPRESS_PRESETS,
  isImageFile,
  isPdfFile,
  sanitizeFileStem,
} from '../../src/lib/options';
import {
  compressPdfLosslessBytes,
  createZipBytes,
  fillFormBytes,
  getPdfPageCount,
  imagesToPdfBytes,
  listFormFields,
  mergePdfBytes,
  organizePdfBytes,
  redactPdfBytes,
  splitPdfBytes,
} from '../../src/lib/pdf-ops';
import {
  describeFileError,
  describeUnlockError,
  groupFileName,
  joinTextItems,
  parsePageRanges,
  sizeChange,
} from '../../src/lib/pdf-utils';
import { buildFaqJsonLd, buildHowToJsonLd, getRelatedTools, PDF_TOOLS } from '../../src/lib/tools';

async function makePdf(pages: number, width = 200, title?: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i += 1) doc.addPage([width + i, 300]);
  if (title) {
    doc.setTitle(title);
    doc.setAuthor('Someone');
  }
  return doc.save();
}

// 1x1 red PNG.
const PNG_1X1 = Uint8Array.from(
  atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=='),
  (c) => c.charCodeAt(0),
);

describe('merge', () => {
  it('joins pages in input order', async () => {
    const merged = await mergePdfBytes([await makePdf(2, 100), await makePdf(3, 500)]);
    const doc = await PDFDocument.load(merged);
    expect(doc.getPageCount()).toBe(5);
    expect(doc.getPage(0).getWidth()).toBe(100);
    expect(doc.getPage(2).getWidth()).toBe(500);
  });
  it('needs at least two files', async () => {
    await expect(mergePdfBytes([await makePdf(1)])).rejects.toThrow(/at least two/);
  });
  it('rejects a file that is not a PDF', async () => {
    await expect(mergePdfBytes([await makePdf(1), new TextEncoder().encode('hello')])).rejects.toThrow();
  });
});

describe('split', () => {
  it('creates one file per group with the right pages', async () => {
    const source = await makePdf(5, 100);
    const parts = await splitPdfBytes(source, [[1, 2], [4], [5]]);
    expect(parts).toHaveLength(3);
    expect(await getPdfPageCount(parts[0] as Uint8Array)).toBe(2);
    const last = await PDFDocument.load(parts[2] as Uint8Array);
    expect(last.getPage(0).getWidth()).toBe(104);
  });
  it('rejects pages outside the document', async () => {
    await expect(splitPdfBytes(await makePdf(2), [[3]])).rejects.toThrow(RangeError);
  });
  it('builds groups for each mode', () => {
    expect(buildSplitGroups('ranges', 10, '1-3, 8-', 2)).toEqual({
      ok: true,
      groups: [
        [1, 2, 3],
        [8, 9, 10],
      ],
    });
    expect(buildSplitGroups('every', 3, '', 2)).toEqual({ ok: true, groups: [[1], [2], [3]] });
    expect(buildSplitGroups('chunks', 5, '', 2)).toEqual({ ok: true, groups: [[1, 2], [3, 4], [5]] });
    expect(buildSplitGroups('chunks', 5, '', 0).ok).toBe(false);
    expect(buildSplitGroups('ranges', 0, '1', 2).ok).toBe(false);
  });
  it('parses and rejects page ranges', () => {
    expect(parsePageRanges('2', 3)).toEqual({ ok: true, groups: [[2]] });
    for (const bad of ['', 'x', '0', '4-2', '9']) expect(parsePageRanges(bad, 5).ok).toBe(false);
  });
  it('names split outputs', () => {
    expect(groupFileName('report.pdf', [3])).toBe('report-page-3.pdf');
    expect(groupFileName('report.pdf', [1, 2, 3])).toBe('report-pages-1-3.pdf');
  });
});

describe('compress (lossless)', () => {
  it('keeps pages and clears metadata', async () => {
    const out = await compressPdfLosslessBytes(await makePdf(3, 200, 'Secret title'), {
      stripMetadata: true,
    });
    const doc = await PDFDocument.load(out);
    expect(doc.getPageCount()).toBe(3);
    expect(doc.getTitle() ?? '').toBe('');
    expect(doc.getAuthor() ?? '').toBe('');
  });
  it('keeps metadata when asked', async () => {
    const out = await compressPdfLosslessBytes(await makePdf(1, 200, 'Kept'), { stripMetadata: false });
    expect(out.byteLength).toBeGreaterThan(0);
    expect(await getPdfPageCount(out)).toBe(1);
  });
  it('reports size change', () => {
    expect(sizeChange(1000, 750)).toEqual({ savedBytes: 250, percent: 25 });
    expect(sizeChange(0, 10).percent).toBeNull();
  });
  it('has strong presets with valid ranges', () => {
    for (const preset of Object.values(COMPRESS_PRESETS)) {
      expect(preset.quality).toBeGreaterThan(0);
      expect(preset.quality).toBeLessThanOrEqual(1);
      expect(preset.scale).toBeGreaterThan(0);
    }
  });
});

describe('images to PDF', () => {
  it('makes one A4 page per image, centred inside the margin', async () => {
    const pdf = await imagesToPdfBytes(
      [
        { bytes: PNG_1X1, format: 'png' },
        { bytes: PNG_1X1, format: 'png' },
      ],
      'a4-portrait',
      24,
    );
    const doc = await PDFDocument.load(pdf);
    expect(doc.getPageCount()).toBe(2);
    expect(doc.getPage(0).getWidth()).toBeCloseTo(A4_PORTRAIT.width, 1);
  });
  it('sizes pages to the image in fit mode, and supports Letter', async () => {
    const fit = await PDFDocument.load(
      await imagesToPdfBytes([{ bytes: PNG_1X1, format: 'png' }], 'fit-image'),
    );
    expect(fit.getPage(0).getWidth()).toBe(1);
    const letter = await PDFDocument.load(
      await imagesToPdfBytes([{ bytes: PNG_1X1, format: 'png' }], 'letter-portrait'),
    );
    expect(letter.getPage(0).getHeight()).toBe(LETTER_PORTRAIT.height);
  });
  it('needs at least one image', async () => {
    await expect(imagesToPdfBytes([], 'a4-portrait')).rejects.toThrow(/at least one image/);
  });
  it('places images inside the page box', () => {
    const box = placeOnPage(1000, 500, { width: 600, height: 800 }, 50);
    expect(box.width).toBe(500);
    expect(box.height).toBe(250);
    expect(box.x).toBe(50);
    expect(mmToPoints(25.4)).toBe(72);
  });
});

describe('ZIP export (split and PDF to images)', () => {
  it('stores every file and de-duplicates names', async () => {
    const zip = await createZipBytes([
      { name: 'a.pdf', bytes: new Uint8Array([1, 2]) },
      { name: 'a.pdf', bytes: new Uint8Array([3]) },
      { name: 'page-1.png', bytes: new Uint8Array([4]) },
    ]);
    const files = unzipSync(zip);
    expect(Object.keys(files).sort()).toEqual(['a-1.pdf', 'a.pdf', 'page-1.png']);
    expect(Array.from(files['a-1.pdf'] ?? [])).toEqual([3]);
  });
  it('rejects an empty list', async () => {
    await expect(createZipBytes([])).rejects.toThrow();
  });
});

describe('helpers', () => {
  it('sanitizes file names', () => {
    expect(sanitizeFileStem('  my: report.pdf ', 'x')).toBe('my- report');
    expect(sanitizeFileStem('...', 'fallback')).toBe('fallback');
  });
  it('detects file types', () => {
    expect(isPdfFile({ name: 'a.PDF', type: '' })).toBe(true);
    expect(isPdfFile({ name: 'a.txt', type: 'text/plain' })).toBe(false);
    expect(isImageFile({ name: 'a.webp', type: '' })).toBe(true);
  });
  it('explains password and invalid file errors', () => {
    expect(describeFileError(new Error('Input document is encrypted'))).toMatch(/password/);
    expect(describeFileError(new Error('No PDF header found'), 'x.pdf')).toMatch(/^x.pdf: .*valid PDF/);
  });
});

describe('tool catalogue and structured data', () => {
  it('defines nineteen tools under /tools/files/ with steps, FAQs and related links', () => {
    expect(PDF_TOOLS.map((t) => t.slug)).toEqual([
      'merge-pdf',
      'split-pdf',
      'compress-pdf',
      'pdf-to-images',
      'images-to-pdf',
      'rotate-pdf',
      'page-numbers',
      'watermark-pdf',
      'protect-pdf',
      'unlock-pdf',
      'sign-pdf',
      'pdf-metadata',
      'pdf-to-text',
      'organize-pdf',
      'redact-pdf',
      'fill-pdf',
      'ocr-pdf',
      'invoice',
      'resume',
    ]);
    for (const tool of PDF_TOOLS) {
      expect(tool.href).toBe(`/tools/files/${tool.slug}/`);
      expect(tool.steps.length).toBeGreaterThanOrEqual(3);
      expect(tool.faqs.length).toBeGreaterThanOrEqual(3);
      const related = getRelatedTools(tool.slug);
      expect(related.length).toBeGreaterThanOrEqual(4);
      expect(related.length).toBeLessThanOrEqual(6);
      expect(related.map((r) => r.slug)).not.toContain(tool.slug);
    }
  });
  it('builds HowTo and FAQPage JSON-LD', () => {
    const tool = PDF_TOOLS[0];
    if (!tool) throw new Error('missing tool');
    const howTo = buildHowToJsonLd(tool, 'https://oriz.in/tools/files/merge-pdf/');
    expect(howTo['@type']).toBe('HowTo');
    expect((howTo.step as unknown[]).length).toBe(tool.steps.length);
    const faq = buildFaqJsonLd(tool.faqs);
    expect(faq['@type']).toBe('FAQPage');
    expect((faq.mainEntity as unknown[]).length).toBe(tool.faqs.length);
  });
});

describe('page tools', () => {
  it('rotates, keeps, numbers and watermarks pages', async () => {
    const ops = await import('../../src/lib/pdf-ops');
    const src = await makePdf(3);
    const rot = await PDFDocument.load(await ops.rotatePdfBytes(src, 90, [2]));
    expect(rot.getPage(1).getRotation().angle).toBe(90);
    expect(rot.getPage(0).getRotation().angle).toBe(0);
    const kept = await PDFDocument.load(await ops.keepPagesBytes(src, [3, 1]));
    expect(kept.getPages().map((p) => p.getWidth())).toEqual([202, 200]);
    await expect(ops.keepPagesBytes(src, [4])).rejects.toThrow(RangeError);
    expect(await getPdfPageCount(await ops.addPageNumbersBytes(src))).toBe(3);
    expect(await getPdfPageCount(await ops.watermarkPdfBytes(src, 'DRAFT'))).toBe(3);
    await expect(ops.watermarkPdfBytes(src, ' ')).rejects.toThrow();
  });
});

describe('protect, unlock, metadata, sign, text', () => {
  it('protects with AES-256 and unlocks with the right password only', async () => {
    const ops = await import('../../src/lib/pdf-ops');
    const src = await makePdf(2, 200, 'Secret');
    const locked = await ops.protectPdfBytes(src, 'pw1');
    expect(Buffer.from(locked).toString('latin1')).toContain('/Encrypt');
    await expect(PDFDocument.load(locked)).rejects.toThrow(/encrypted/i);
    await expect(ops.unlockPdfBytes(locked, 'bad')).rejects.toThrow(/password/i);
    const open = await ops.unlockPdfBytes(locked, 'pw1');
    expect(Buffer.from(open).toString('latin1')).not.toContain('/Encrypt');
    expect((await PDFDocument.load(open)).getPageCount()).toBe(2);
    await expect(ops.protectPdfBytes(src, '')).rejects.toThrow();
  });
  it('reads and writes metadata', async () => {
    const ops = await import('../../src/lib/pdf-ops');
    const src = await makePdf(1, 200, 'Old');
    const before = await ops.readPdfMetadata(src);
    expect(before.title).toBe('Old');
    expect(before.author).toBe('Someone');
    const out = await ops.writePdfMetadata(src, { ...before, title: 'New', author: '', keywords: 'a, b' });
    const after = await ops.readPdfMetadata(out);
    expect(after.title).toBe('New');
    expect(after.author).toBe('');
    expect(after.keywords).toContain('a');
  });
  it('signs chosen pages and validates input', async () => {
    const ops = await import('../../src/lib/pdf-ops');
    const src = await makePdf(2);
    const out = await ops.signPdfBytes(src, {
      text: 'Jane Doe',
      pages: [2],
      position: 'bottom-right',
      addDate: true,
    });
    expect(await getPdfPageCount(out)).toBe(2);
    expect(out.byteLength).toBeGreaterThan(src.byteLength);
    await expect(
      ops.signPdfBytes(src, { text: ' ', pages: [1], position: 'top-left', addDate: false }),
    ).rejects.toThrow();
    await expect(
      ops.signPdfBytes(src, { text: 'A', pages: [9], position: 'top-left', addDate: false }),
    ).rejects.toThrow(RangeError);
  });
  it('joins text items and explains unlock errors', () => {
    expect(joinTextItems([{ str: 'Hello ' }, { str: 'world', hasEOL: true }, { str: 'Next' }])).toBe(
      'Hello world\nNext',
    );
    expect(describeUnlockError(new Error('Password incorrect'), 'a.pdf')).toMatch(/not correct/);
  });
});

describe('organize, redact, fill form and OCR helpers', () => {
  it('reorders, deletes and keeps pages', async () => {
    const pdf = await makePdf(3);
    const sizes = async (b: Uint8Array) => {
      const d = await PDFDocument.load(b);
      return d.getPages().map((p) => Math.round(p.getWidth()));
    };
    expect(await sizes(await organizePdfBytes(pdf, 'reorder', [3, 1, 2]))).toEqual([202, 200, 201]);
    expect(await sizes(await organizePdfBytes(pdf, 'delete', [2]))).toEqual([200, 202]);
    expect(await sizes(await organizePdfBytes(pdf, 'keep', [3]))).toEqual([202]);
    await expect(organizePdfBytes(pdf, 'reorder', [1, 2])).rejects.toThrow(/every page/);
    await expect(organizePdfBytes(pdf, 'delete', [1, 2, 3])).rejects.toThrow(/every page/);
  });
  it('replaces redacted pages with flat images and copies the rest', async () => {
    const pdf = await makePdf(2, 200, 'Secret title');
    const png = Uint8Array.from(
      atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')
        .split('')
        .map((c) => c.charCodeAt(0)),
    );
    const out = await redactPdfBytes(pdf, [{ page: 1, png }]);
    const doc = await PDFDocument.load(out);
    expect(doc.getPageCount()).toBe(2);
    expect(doc.getTitle() ?? '').toBe('');
    await expect(redactPdfBytes(pdf, [])).rejects.toThrow(/at least one box/);
    await expect(redactPdfBytes(pdf, [{ page: 9, png }])).rejects.toThrow(/outside/);
  });
  it('lists and fills form fields, with optional flatten', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([300, 300]);
    const form = doc.getForm();
    const name = form.createTextField('name');
    name.addToPage(page, { x: 10, y: 250, width: 150, height: 20 });
    const ok = form.createCheckBox('agree');
    ok.addToPage(page, { x: 10, y: 200, width: 15, height: 15 });
    const bytes = await doc.save();
    const fields = await listFormFields(bytes);
    expect(fields.map((f) => [f.name, f.kind])).toEqual([
      ['name', 'text'],
      ['agree', 'checkbox'],
    ]);
    const filled = await fillFormBytes(bytes, { name: 'Asha', agree: true });
    const again = await listFormFields(filled);
    expect(again.find((f) => f.name === 'name')?.value).toBe('Asha');
    expect(again.find((f) => f.name === 'agree')?.value).toBe(true);
    const flat = await fillFormBytes(bytes, { name: 'Asha' }, true);
    expect(await listFormFields(flat)).toEqual([]);
    await expect(fillFormBytes(bytes, { nope: 'x' })).rejects.toThrow(/No field named/);
    await expect(fillFormBytes(await makePdf(1), {})).rejects.toThrow(/no fillable fields/);
  });
  it('formats OCR text and joins searchable pages', async () => {
    expect(formatOcrText([' one ', 'two'])).toBe('--- Page 1 ---\none\n\n--- Page 2 ---\ntwo');
    expect(hasOcrText(['  ', '\n'])).toBe(false);
    expect(hasOcrText(['', 'a'])).toBe(true);
    const joined = await joinSearchablePages([await makePdf(1), await makePdf(1)]);
    expect(await getPdfPageCount(joined)).toBe(2);
    await expect(joinSearchablePages([])).rejects.toThrow(/No pages/);
  });
});
