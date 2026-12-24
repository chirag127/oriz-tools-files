# oriz-tools-files

Free PDF, invoice and resume tools that run in your browser. Served at `oriz.in/tools/files/`.

- Site code: `site/` (Astro, React islands, Tailwind v4, shadcn/ui, oriz-kit shell).
- Child repos: `subs/` (none yet).
- Tools: merge, split, compress, rotate, organize, sign, watermark, page numbers, protect, unlock, redact,
  fill form, metadata, PDF to text, PDF to images, images to PDF, OCR, GST invoice, resume.

Files never leave the device. See `site/package.json` for commands.

The resume editor autosaves in this browser. If local storage is unavailable or full, it shows a “Not saved locally” warning; use **Export JSON** to keep your work. A failed reset leaves the current resume intact.
