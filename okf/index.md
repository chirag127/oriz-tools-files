---
okf_version: "0.3"
title: "oriz-tools-files knowledge"
description: "Repository scope, commands, and navigation for oriz-tools-files within the ORIZ site family."
license: AGPL-3.0-or-later
---

# oriz-tools-files knowledge

Free PDF, invoice and resume tools that run in your browser. Served at oriz.in/tools/files/.

## Scope and ownership

- Checkout: `subs/oriz-tools/subs/oriz-tools-files` inside `oriz-site`.
- This repository owns its local source, commands, architecture, decisions, and review lessons. Family policy and routing belong to the [ORIZ umbrella](../../../../../okf/index.md).
- This checkout has no checked-out child repositories declared in its root `.gitmodules`.
- Parent bundle: [oriz-tools](../../../okf/index.md).

## Commands

Commands below are taken from the checked-out package manifests. Run them in the listed directory; deploy and publishing commands are not implied by a build.

### `site`

Source: [site/package.json](../site/package.json).

`pnpm install` installs this package.

| Command | Script |
| --- | --- |
| `pnpm run dev` | `astro dev` |
| `pnpm run build` | `node scripts/copy-pdfjs-assets.ts && astro build && node scripts/postbuild.ts` |
| `pnpm run preview` | `astro preview --host 127.0.0.1 --port 4321` |
| `pnpm run typecheck` | `astro check` |
| `pnpm run lint` | `biome check .` |
| `pnpm run format` | `biome check --write .` |
| `pnpm run test` | `vitest run` |
| `pnpm run test:e2e` | `playwright test` |
| `pnpm run check:budget` | `node scripts/check-budget.ts` |
| `pnpm run check` | `npm run typecheck && npm run lint && npm test` |
| `pnpm run deploy` | `wrangler deploy` |

## Local sources

- [README.md](../README.md)
- [AGENTS.md](../AGENTS.md)

Package scripts and `.gitmodules` describe this checkout. Older README names and URLs may describe a retired deployment; use the umbrella route table before deploying.
