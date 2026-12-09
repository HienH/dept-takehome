# AI Booking Audit (DEPT take-home)

`SPEC.md` is the spec. Read it first. Do not add anything it does not ask for.

## Project map
Pipeline scripts over JSON files. Shared code at the bottom, providers wrap outside APIs, stages each own one pipeline step, scripts drive the stages. Imports flow downward only.

- `src/shared/domain/` - zod schemas (the one source of every type), the ports (KeywordVolumeSource, AnswerEngine, StructuredModel, FxRateSource) and pure business rules: brand matching, the business-name check, bookability, question roles, the numbers. No I/O, no clock. Imports nothing from other areas.
- `src/shared/config/` - every tunable value: audit settings (brand, spellings, domain, service, city, keyword groups), model ids, prices, call cap, retry and concurrency settings, location payloads. May import: shared/domain.
- `src/shared/lib/` - small generic helpers: the one retry wrapper, the call budget, the UK run window, the concurrency pool, env loading. May import: shared/domain, shared/config.
- `src/shared/store/` - audit folder paths and zod-validated JSON read/write; raw files are write-once. May import: shared/domain, shared/config.
- `src/providers/` - adapters: one folder per outside API (dataforseo, openai, gemini, claude, fx), each implementing a domain port. Returns domain shapes, never raw SDK types. Never imported by stages. May import: shared.
- `src/stages/` - one folder per pipeline stage (keywords, questions, run, label, competitors, count, plan, eval). Each takes its ports as arguments, reads the previous stage's files through the store and writes its own. Stages never import each other or providers. May import: shared.
- `scripts/` - thin CLI entry per stage; the only place that picks adapters and passes them to stages. May import: stages, providers, shared.
- `data/` - saved audits and the reused keyword check. Not code.
- `plans/` - slice plans while a build runs. Deleted after.

## Rules that bite
- Keys live in `.env.local` (gitignored). Never print, log or echo them.
- Paid calls only when the operator says so. Tests are offline and cover only domain functions.
- Every outside call goes through the one retry wrapper in `src/shared/lib/`.
- Never swallow errors: mark the item failed with the error saved, or rethrow.
- No em dashes. Vitest only.

## Checks
- While working: `npm run typecheck`, `npm run lint` and `npm test` (CI runs the same on every PR).
- The repo is public and read by interviewers: clean, simple, intentional code; no dead code, no clever abstractions.
- Before a live run: `npm run preflight`.
