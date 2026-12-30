// Site navigation built from the tool catalogue: header, sidebar groups, footer and the home card groups.
// One list, so the sidebar, the phone menu and the home page always show the same tools in the same groups.
import type { FooterProps, HeaderProps, SidebarProps } from '@chirag127/oriz-astro';
import { orizFooter } from '@chirag127/oriz-brand';
import {
  ArrowUpDownIcon,
  EraserIcon,
  FileImageIcon,
  FileOutputIcon,
  FilePlusIcon,
  FileTextIcon,
  HashIcon,
  LayersIcon,
  LockIcon,
  LockOpenIcon,
  Minimize2Icon,
  ReceiptIcon,
  RotateCwIcon,
  ScanTextIcon,
  ScissorsIcon,
  SignatureIcon,
  StampIcon,
  TagsIcon,
  TextCursorInputIcon,
  Trash2Icon,
  UserIcon,
} from 'lucide-react';
import { type NavItem, PDF_TOOLS, type PdfToolDef } from './tools';

export const ICONS = {
  layers: LayersIcon,
  scissors: ScissorsIcon,
  minimize: Minimize2Icon,
  image: FileImageIcon,
  'file-plus': FilePlusIcon,
  rotate: RotateCwIcon,
  trash: Trash2Icon,
  'file-output': FileOutputIcon,
  'arrow-up-down': ArrowUpDownIcon,
  hash: HashIcon,
  stamp: StampIcon,
  lock: LockIcon,
  'lock-open': LockOpenIcon,
  signature: SignatureIcon,
  tags: TagsIcon,
  'file-text': FileTextIcon,
  eraser: EraserIcon,
  form: TextCursorInputIcon,
  scan: ScanTextIcon,
  receipt: ReceiptIcon,
  user: UserIcon,
} as const satisfies Record<PdfToolDef['icon'], unknown>;

export interface ToolGroup {
  readonly label: string;
  readonly description: string;
  readonly slugs: readonly PdfToolDef['slug'][];
}

export const TOOL_GROUPS: readonly ToolGroup[] = [
  {
    label: 'Organize',
    description: 'Combine, split, turn, reorder and shrink PDF files.',
    slugs: ['merge-pdf', 'split-pdf', 'rotate-pdf', 'organize-pdf', 'compress-pdf'],
  },
  {
    label: 'Convert',
    description: 'Turn PDFs into images or text, and images into PDFs.',
    slugs: ['pdf-to-images', 'images-to-pdf', 'pdf-to-text', 'ocr-pdf'],
  },
  {
    label: 'Edit',
    description: 'Number, stamp, sign, fill and describe your PDFs.',
    slugs: ['page-numbers', 'watermark-pdf', 'sign-pdf', 'fill-pdf', 'pdf-metadata'],
  },
  {
    label: 'Secure',
    description: 'Lock, unlock and black out private parts of a PDF.',
    slugs: ['protect-pdf', 'unlock-pdf', 'redact-pdf'],
  },
  {
    label: 'Builders',
    description: 'Make an invoice or a resume and save it as a PDF.',
    slugs: ['invoice', 'resume'],
  },
];

const bySlug = new Map(PDF_TOOLS.map((tool) => [tool.slug, tool]));

export function groupTools(group: ToolGroup): PdfToolDef[] {
  return group.slugs.map((slug) => {
    const tool = bySlug.get(slug);
    if (!tool) throw new Error(`Unknown tool in TOOL_GROUPS: ${slug}`);
    return tool;
  });
}

const item = (tool: PdfToolDef): NavItem => ({ label: tool.name, href: tool.href });
const HOME: NavItem = { label: 'File tools', href: '/tools/files/' };
const builders = TOOL_GROUPS.find((g) => g.label === 'Builders');
const BUILDER_ITEMS = builders ? groupTools(builders).map(item) : [];
const PDF_ITEMS = PDF_TOOLS.filter((t) => !builders?.slugs.includes(t.slug)).map(item);

export const HEADER: HeaderProps = {
  name: 'Oriz Files',
  homeHref: '/tools/files/',
  nav: [HOME, ...BUILDER_ITEMS],
  tools: PDF_ITEMS,
  toolsLabel: 'PDF tools',
  allLabel: 'All file tools',
};

export const SIDEBAR: SidebarProps = {
  label: 'File tools',
  items: [{ label: 'All file tools', href: '/tools/files/' }],
  groups: TOOL_GROUPS.map((group) => ({ label: group.label, items: groupTools(group).map(item) })),
};

export const FOOTER: FooterProps = {
  ...orizFooter,
  name: 'Oriz Files',
  blurb: 'Free PDF, invoice and resume tools that run in your browser. Your files stay on your device.',
  sectionTitle: 'Files',
  links: [HOME, ...BUILDER_ITEMS],
  toolsTitle: 'PDF tools',
  tools: PDF_ITEMS,
  more: [
    { label: 'Source code', href: 'https://github.com/chirag127/oriz-tools-files' },
    { label: 'llms.txt', href: '/tools/files/llms.txt' },
    { label: 'Third-party licenses', href: '/tools/files/third-party-licenses/COMPONENTS.txt' },
    { label: 'Files privacy policy', href: '/tools/files/privacy/' },
    { label: 'Files terms of use', href: '/tools/files/terms/' },
  ],
  credit: 'PDF.js and pdf-lib power the tools.',
  sourceHref: 'https://github.com/chirag127/oriz-tools-files',
};
