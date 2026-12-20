// Owner decision 2026-12-20: no GA4, Clarity, PostHog, AdSense or any other third-party tracker,
// and no consent or cookie banner. The Cloudflare Web Analytics beacon is added at deploy time,
// so this site loads no analytics itself. Scans source always, and the build output when it exists.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();

// Never allowed anywhere: tracker loaders and banner markup.
const STRICT: readonly RegExp[] = [
  /googletagmanager/i,
  /google-analytics\.com/i,
  /\bgtag\(/,
  /\bgtag\s*\?\.\s*\(/,
  /clarity\.ms/i,
  /googlesyndication/i,
  /adsbygoogle/i,
  /data-consent/i,
  /consent-banner/i,
];

// Also banned in this site's own source and in every built page.
// (Shared kit JS chunks may still carry unused PostHog and consent helpers; no page loads them.)
const FULL: readonly RegExp[] = [...STRICT, /posthog/i, /oriz_consent/i];

function files(dir: string, exts: readonly string[]): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full, exts);
    return exts.some((ext) => entry.name.endsWith(ext)) ? [full] : [];
  });
}

function hits(paths: readonly string[], patterns: readonly RegExp[]): string[] {
  const found: string[] = [];
  for (const path of paths) {
    const text = readFileSync(path, 'utf8');
    for (const pattern of patterns) {
      if (pattern.test(text)) found.push(`${relative(root, path).replaceAll('\\', '/')}: ${pattern}`);
    }
  }
  return found;
}

describe('no third-party trackers and no consent banner', () => {
  it('source has no tracker or banner code', () => {
    const src = files(resolve(root, 'src'), ['.ts', '.tsx', '.astro', '.mjs', '.js']);
    expect(src.length).toBeGreaterThan(0);
    expect(hits(src, FULL)).toEqual([]);
  });

  it('config has no tracker env mappings', () => {
    const config = ['.env.example', 'astro.config.mjs', 'src/env.d.ts', '../.github/workflows/ci.yml']
      .map((p) => resolve(root, p))
      .filter((p) => existsSync(p));
    const text = config.map((p) => readFileSync(p, 'utf8')).join('\n');
    expect(text).not.toMatch(/(NEXT_)?PUBLIC_(GA|CLARITY|POSTHOG|ADSENSE|ADS_)\w*/);
  });

  const dist = resolve(root, 'dist');
  it.runIf(existsSync(dist))('built HTML has no tracker or banner code', () => {
    const html = files(dist, ['.html']);
    expect(html.length).toBeGreaterThan(0);
    expect(hits(html, FULL)).toEqual([]);
  });

  it.runIf(existsSync(dist))('built JS has no tracker loader or banner markup', () => {
    expect(hits(files(dist, ['.js', '.mjs']), STRICT)).toEqual([]);
  });
});
