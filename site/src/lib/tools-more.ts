// Catalogue entries for the tools that are not in the original PDF set:
// organize, redact, fill form, OCR, invoice and resume.
import type { PdfToolDef } from './tools';

const FREE = 'Yes. It is free with no sign-up, no watermark from us and no daily limit.';

export const MORE_TOOLS: readonly PdfToolDef[] = [
  {
    slug: 'organize-pdf',
    name: 'Reorder and delete PDF pages',
    shortName: 'Organize',
    tagline: 'Reorder pages, delete pages or keep only the pages you need.',
    description:
      'Reorder, delete or extract pages of a PDF in your browser. Type the page numbers, download the new file, and nothing is uploaded.',
    href: '/tools/files/organize-pdf/',
    icon: 'arrow-up-down',
    badge: 'New',
    howToTitle: 'How to reorder or delete PDF pages in your browser',
    steps: [
      { title: 'Choose a PDF', text: 'Pick or drop one PDF file. The page count shows at once.' },
      {
        title: 'Pick an action and pages',
        text: 'Choose reorder, delete or keep. Type page numbers such as 3, 1, 2 or 2, 5-7.',
      },
      { title: 'Download', text: 'Select the button and the new PDF downloads.' },
    ],
    faqs: [
      {
        question: 'Is my PDF uploaded when I reorder or delete pages?',
        answer: 'No. The PDF is read and changed inside your browser tab. It never leaves your device.',
      },
      {
        question: 'Does it lower quality?',
        answer: 'No. Pages are copied as they are. Text stays selectable and images are not re-encoded.',
      },
      { question: 'Is this tool free?', answer: FREE },
    ],
  },
  {
    slug: 'redact-pdf',
    name: 'Redact PDF',
    shortName: 'Redact',
    tagline: 'Black out private text and images for good.',
    description:
      'Redact a PDF in your browser. Draw boxes over private details. The redacted pages are flattened to pictures, so the hidden text is truly removed.',
    href: '/tools/files/redact-pdf/',
    icon: 'eraser',
    badge: 'New',
    howToTitle: 'How to redact a PDF in your browser',
    steps: [
      { title: 'Choose a PDF', text: 'Pick or drop one PDF file. Page one opens in the viewer.' },
      {
        title: 'Draw boxes',
        text: 'Drag over anything private. Use Next and Previous to move between pages. Undo removes the last box.',
      },
      {
        title: 'Apply and download',
        text: 'Pages with boxes become flat pictures with black bars. Other pages are copied unchanged.',
      },
    ],
    faqs: [
      {
        question: 'Is the hidden text really gone?',
        answer:
          'Yes. Each redacted page is drawn to an image with the black boxes burned in, then the page is rebuilt from that image. The old text layer is not kept.',
      },
      {
        question: 'Why can I not select text on redacted pages?',
        answer: 'The page is now a picture. That is what makes the redaction permanent.',
      },
      { question: 'Is my PDF uploaded?', answer: 'No. Everything happens in your browser tab.' },
    ],
  },
  {
    slug: 'fill-pdf',
    name: 'Fill PDF form',
    shortName: 'Fill form',
    tagline: 'Type into the fields of a fillable PDF and save it.',
    description:
      'Fill a PDF form in your browser. Type into text boxes, tick check boxes and choose from lists. Optionally flatten the form so it can no longer be edited.',
    href: '/tools/files/fill-pdf/',
    icon: 'form',
    badge: 'New',
    howToTitle: 'How to fill a PDF form in your browser',
    steps: [
      { title: 'Choose a form', text: 'Pick or drop a fillable PDF. Its fields are listed below.' },
      { title: 'Fill the fields', text: 'Type text, tick boxes and pick options from the lists.' },
      {
        title: 'Download',
        text: 'Choose whether to flatten the form, then download the filled PDF.',
      },
    ],
    faqs: [
      {
        question: 'Why does it say there are no fields?',
        answer:
          'The PDF is not a fillable form. It may be a scan or a plain document. Try Sign PDF or Watermark PDF to put text on it instead.',
      },
      {
        question: 'What does flatten mean?',
        answer: 'Flatten turns the typed values into plain page content. The fields can no longer be edited.',
      },
      { question: 'Is my form uploaded?', answer: 'No. The form is filled inside your browser tab.' },
    ],
  },
  {
    slug: 'ocr-pdf',
    name: 'OCR PDF',
    shortName: 'OCR',
    tagline: 'Turn scanned pages into text you can copy, or a searchable PDF.',
    description:
      'Run OCR on a scanned PDF in your browser. Get the text, or download a searchable PDF. Your pages are read on your device and are never uploaded.',
    href: '/tools/files/ocr-pdf/',
    icon: 'scan',
    badge: 'New',
    howToTitle: 'How to OCR a scanned PDF in your browser',
    steps: [
      { title: 'Choose a scan', text: 'Pick or drop a scanned PDF. Choose the language of the text.' },
      {
        title: 'Run OCR',
        text: 'Each page is drawn and read in your browser. Large files take a few minutes.',
      },
      { title: 'Copy or download', text: 'Copy the text, save it as TXT, or download a searchable PDF.' },
    ],
    faqs: [
      {
        question: 'Are my pages uploaded?',
        answer:
          'No. The pages are read in your browser. Only the small language data file is fetched from a public CDN the first time you use a language.',
      },
      {
        question: 'How accurate is it?',
        answer:
          'Clear scans of printed text read well. Handwriting, low resolution and skewed pages read poorly.',
      },
      { question: 'Is OCR PDF free?', answer: FREE },
    ],
  },
  {
    slug: 'invoice',
    name: 'GST invoice maker',
    shortName: 'Invoice',
    tagline: 'Make a GST invoice with CGST, SGST or IGST and download it as a PDF.',
    description:
      'Make a GST invoice free in your browser. Add line items, discount and tax, see the totals in words, then download a PDF. Nothing is uploaded.',
    href: '/tools/files/invoice/',
    icon: 'receipt',
    badge: 'Popular',
    howToTitle: 'How to make a GST invoice in your browser',
    steps: [
      {
        title: 'Fill in the details',
        text: 'Add your business, the client, the invoice number and the tax mode.',
      },
      {
        title: 'Add line items',
        text: 'Enter a description, quantity, rate and tax percent. Totals update as you type.',
      },
      {
        title: 'Download the PDF',
        text: 'Download a PDF, or print the preview. Your draft is saved in this browser.',
      },
    ],
    faqs: [
      {
        question: 'Does it work out CGST, SGST and IGST?',
        answer:
          'Yes. Choose CGST plus SGST for sales inside a state, or IGST for sales between states. Tax is worked out per line.',
      },
      {
        question: 'Is my data stored anywhere?',
        answer:
          'Only in this browser on this device. Nothing is sent to a server. Use Export to keep a copy.',
      },
      { question: 'Is the invoice maker free?', answer: FREE },
    ],
  },
  {
    slug: 'resume',
    name: 'Resume builder',
    shortName: 'Resume',
    tagline: 'Build a clean one-page resume and save it as a PDF.',
    description:
      'Build a resume free in your browser. Pick a template, fill in your details, check keywords against a job post, then save a PDF. Nothing is uploaded.',
    href: '/tools/files/resume/',
    icon: 'user',
    badge: 'Popular',
    howToTitle: 'How to build a resume in your browser',
    steps: [
      { title: 'Fill in your details', text: 'Add your contact details, experience, education and skills.' },
      {
        title: 'Pick a template',
        text: 'Choose a layout and an accent color. The preview updates as you type.',
      },
      {
        title: 'Save as PDF',
        text: 'Use Download PDF and pick Save as PDF in the print window. Your draft stays in this browser.',
      },
    ],
    faqs: [
      {
        question: 'Is my resume stored on a server?',
        answer:
          'No. It is saved only in this browser. Use Export JSON to keep a copy or move it to another device.',
      },
      {
        question: 'What does the job match check do?',
        answer:
          'Paste a job post. The tool lists the keywords the post uses that your resume does not. It runs on your device.',
      },
      { question: 'Is the resume builder free?', answer: FREE },
    ],
  },
];
