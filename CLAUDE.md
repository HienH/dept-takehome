# AI Booking Audit (DEPT take-home)

`SPEC.md` is the spec. Read it first. Do not add anything it does not ask for.

## Project map
Pipeline scripts over JSON files, plus a read-only Next.js report site over the saved files. Shared code at the bottom, providers wrap outside APIs, stages each own one pipeline step, scripts drive the stages. The site follows Feature-Sliced Design: routes, pages, entities, shared. Imports flow downward only. Frontend code imports with the `@/*` alias (`src/`); pipeline code uses relative paths.

- `src/shared/domain/` - zod schemas (the one source of every type), the ports (KeywordVolumeSource, KeywordIdeasSource, LocationSource, AnswerEngine, StructuredModel, FxRateSource) and pure business rules: brand matching, the business-name check, bookability, question roles, question sets, the numbers (including `scoreRuns`, the one per-answer scoring rule). No I/O, no clock. Imports nothing from other areas. The barrel pulls in `node:crypto`, so client components import only types from it (`import type`).
- `src/shared/config/` - every tunable value: audit settings (brand, spellings, domain, service, city, keyword groups), model ids, prices, call cap, retry and concurrency settings, location payloads; `routes.ts` builds every page link; `site.ts` holds the site name and page title format. May import: shared/domain.
- `src/shared/lib/` - small generic helpers: the one retry wrapper, the call budget, UK time, the concurrency pool, env loading, number formatting. May import: shared/domain, shared/config.
- `src/shared/store/` - audit folder paths and zod-validated JSON read/write (run files, question sets, city settings, the DataForSEO locations list, the run folder list); raw files are write-once. May import: shared/domain, shared/config.
- `src/shared/local/` - the local audit tool's server side: the `LOCAL_AUDITS` guard (`requireLocal()` 404s when it is off) and starting pipeline scripts with `npm run` (awaited, or detached with output to a log file), plus the process check. The child inherits the environment; keys never go on a command line or in a log. May import: shared/domain, shared/config, shared/lib, next/navigation.
- `src/providers/` - adapters: one folder per outside API (dataforseo, openai, gemini, claude, fx), each implementing a domain port. Returns domain shapes, never raw SDK types. Never imported by stages. May import: shared.
- `src/stages/` - one folder per pipeline stage (sets, keywords, questions, run, label, competitors, count, plan, eval); `sets` builds a question set: suggestions and grouping, drafting, and the locations refresh; `questions` writes a city's questions from an approved set, with no AI. Each takes its ports as arguments, reads the previous stage's files through the store and writes its own. Stages never import each other or providers. May import: shared.
- `scripts/` - thin CLI entry per stage, plus `run-chain.ts` (every run stage in order, writing `progress.json`) that `audit-run` and the offline sample (`sample.ts`, fakes in `scripts/sample/`) share; the only place that picks adapters and passes them to stages. May import: stages, providers, shared.
- `src/shared/ui/` - small accessible display primitives the pages share (panel, section, count, data table, facts, visually hidden, button and button link, page header, the select field and filter panel behind the answer filter, and the plain-form pieces of the local screens: text field, form select, checkbox field, submit button, form actions, action error and action result), CSS Modules on the token custom properties. No domain meaning; domain types only where a primitive takes a domain shape (`Count` takes a `Rate`). May import: shared/domain (types), shared/lib, shared/config.
- `src/entities/report/` - the report read model (`ReportData`, `ReportSummary`) and its server-only loader, which reads one run folder through the store and scores answers with the domain's `scoreRuns`. `index.ts` exports the types and the report title; `index.server.ts` exports the loader. May import: shared.
- `src/entities/question-set/` - the read model of the local `/audits` screens: home blocks (each set with the city runs that used it), one set, cities, the DataForSEO locations list, a run's progress (and which run the run screen shows) and app check, plus the "Load city list" form and its action that two screens share. `index.ts` exports the types, the city choices and that form; `index.server.ts` the server-only loaders and the audit slug the screens write under. May import: shared.
- `src/_pages/` - one slice per route (`reports/list`, `reports/detail`, `not-found`): the page component, its route functions and its section components. `reports/detail` owns the three tabs of one report (audit, actions, scan details). Server components, except the filter components. Pages never import each other. May import: entities, shared.
- `src/_pages/audits/` - the local audit screens under `/audits` (`LOCAL_AUDITS=1` only): `home` (one block per question set with its city runs) `set` (one set by status: confirm the groups, write and approve the questions, or read-only with "Edit as a new set"), `new-set` (first city and seed searches, then the paid suggestions), `add-city` (a city's volumes for an approved set), `run` (key check, estimate, start or resume a detached run, progress by stage, the report link) and `app-check` (levels 3 and 4 by hand, saved to the run's `app-check.json`), each with its own server actions. Every page and server action calls `requireLocal()` first; free edits go through the domain's set rules and the store, paid steps through `runScript` after a confirm that shows the estimate. Server components, except the forms. May import: entities, shared.
- `src/_app/` - the root layout, fonts (next/font) and global styles with the design tokens. May import: _pages, entities, shared.
- `app/` - Next.js routes: one-line re-exports from `src/_app` and `src/_pages`, plus route config Next.js must read statically (`dynamicParams`, and `dynamic = "force-dynamic"` on every `/audits` route). May import: _app, _pages.
- `e2e/` - Playwright with axe against the built site. Imports nothing from `src/`.
- `data/` - saved audits and the reused keyword check. Not code.

## Rules that bite
- Keys live in `.env.local` (gitignored). Never print, log or echo them.
- Paid calls only when the operator says so. Tests are offline and cover only domain functions.
- Every outside call goes through the one retry wrapper in `src/shared/lib/`.
- Never swallow errors: mark the item failed with the error saved, or rethrow.
- No em dashes. Vitest only.

## Checks
- While working: `npm run typecheck`, `npm run lint` and `npm test` (CI runs the same on every PR, plus `npm run build` and `npm run e2e`).
- The repo is public and read by interviewers: clean, simple, intentional code; no dead code, no clever abstractions.
- Before a live run: `npm run preflight`.
