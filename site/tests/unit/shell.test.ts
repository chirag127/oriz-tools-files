// Owner decisions 2026-12-20: every Oriz site uses the kit shell (PageFrame, Header, Sidebar, CardGrid/LinkCard,
// Footer). Checks the built pages when dist/ exists (CI runs this after a build on the dev machine; the plain
// `pnpm test` step before `pnpm build` skips it, like no-trackers.test.ts).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const dist = resolve(process.cwd(), 'dist');
const read = (path: string): string => readFileSync(join(dist, path), 'utf8');

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

const between = (html: string, open: RegExp, close: string): string => {
  const start = html.search(open);
  expect(start, `missing ${open}`).toBeGreaterThanOrEqual(0);
  const end = html.indexOf(close, start);
  return html.slice(start, end + close.length);
};

const header = (html: string): string => between(html, /<header[\s>]/, '</header>');
const sidebar = (html: string): string => between(html, /<nav aria-label="File tools"/, '</nav>');
const footer = (html: string): string => between(html, /<footer[\s>]/, '</footer>');

describe.runIf(existsSync(dist))('kit shell in the built pages', () => {
  const home = existsSync(dist) ? read('index.html') : '';
  const merge = existsSync(dist) ? read('merge-pdf/index.html') : '';

  it('every built page has the kit header, sidebar, frame and footer', () => {
    for (const path of htmlFiles(dist)) {
      const html = readFileSync(path, 'utf8');
      expect(header(html), path).toContain('data-oriz-header');
      expect(sidebar(html), path).toContain('data-oriz-sidebar-heading');
      expect(html, path).toContain('data-oriz-frame-grid');
      expect(footer(html), path).toContain('>Cookies<');
    }
  });

  it('header has ghost nav buttons, no pills and nothing sticky', () => {
    for (const html of [home, merge]) {
      const h = header(html);
      expect(h).not.toMatch(/rounded-full/);
      expect(h).not.toMatch(/\bsticky\b/);
      expect(h).toMatch(/rounded-\[0\.5rem\]/);
    }
  });

  it('sidebar is the kit sidebar with group headings', () => {
    const s = sidebar(home);
    const headings = [...s.matchAll(/data-oriz-sidebar-heading[^>]*>([^<]+)</g)].map((m) => m[1]);
    expect(headings).toEqual(['Organize', 'Convert', 'Edit', 'Secure', 'Builders']);
    expect(s).toContain('href="/tools/files/invoice/"');
    expect(s).toContain('href="/tools/files/resume/"');
  });

  it('sidebar marks the current tool page', () => {
    expect(sidebar(merge)).toMatch(/href="\/tools\/files\/merge-pdf\/" aria-current="page"/);
  });

  it('home tool grid uses kit link cards and has no second search box', () => {
    expect(home).not.toContain('id="tool-search"');
    const cards = home.match(/class="group\/card /g) ?? [];
    expect(cards.length).toBeGreaterThanOrEqual(19);
  });

  it('related tools use kit link cards', () => {
    const related = between(merge, /<section aria-labelledby="related"/, '</section>');
    expect(related).toMatch(/class="group\/card /);
  });

  it('footer is the kit footer with the MIT license and the Cookies link', () => {
    const f = footer(home);
    expect(f).toContain('MIT');
    expect(f).toContain('>Cookies<');
    expect(f).not.toMatch(/Cookie policy/);
  });

  it('no page claims the AGPL license', () => {
    const hits = htmlFiles(dist).filter((path) => /\bAGPL\b/.test(readFileSync(path, 'utf8')));
    expect(hits).toEqual([]);
  });
});
