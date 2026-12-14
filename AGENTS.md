# oriz-tools-files

Files tools at `oriz.in/tools/files/<tool>/`. Static Astro site in `site/`, no server.

## Commands (run in `site/`)

| Job | Command |
| --- | --- |
| Install | `pnpm install` |
| Unit tests | `pnpm test` |
| Build | `pnpm build` |
| Lint | `pnpm lint` |
| E2E | `pnpm test:e2e` (after build) |

## Layout

- `site/src/lib/tools.ts` and `tools-more.ts`: tool catalogue (steps, FAQs, related links).
- `site/src/lib/pdf-ops.ts`: pure PDF functions (pdf-lib). `ocr.ts`, `invoice.ts`, `resume.ts`: pure helpers.
- `site/src/components/tools/`: one React island per PDF tool. `invoice/` and `resume/` hold the studios.
- `site/src/pages/<tool>/index.astro`: one page per tool using `ToolLayout.astro`.
- `site/tests/unit/`: Vitest on the pure functions.
