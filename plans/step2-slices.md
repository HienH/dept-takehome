# Step 2 (report page) slices

Depends on step 1 S11 (wiring) being merged first.
Spec: `SPEC.md`, "The report" and "Step 2: the report page". Map: `CLAUDE.md`.
Main user flows (integration):
1. `npm run sample` builds the sample audit offline into `data/audits/clearsight-eye-test/london/<date>/` through the real stages.
2. `npm run build && npm start`: `/` lists the sample report; filters narrow it; the link opens the report.
3. The report shows every section in SPEC order; each action-plan fix links to its cited answers; raw answers filter by question, engine and named.
4. CI: Playwright with axe passes on both pages at 375px and 1280px.

Ownership: T0 creates every stub file; after T0 merges, only the owning slice edits it.

## Waves
- Wave 0 (foundation): T0
- Wave 1: T1, T2, T3, T4
- Wave 2 (wiring): T5

## T0 - Contracts and shell
Goal: Next.js in the repo, the FSD skeleton, tokens, fonts, shared UI primitives, the `ReportData` read model type and stubs, so later slices fill in bodies.
Owns:
- `package.json` (next, react, react-dom, @types/react, @types/react-dom; @playwright/test, @axe-core/playwright; scripts `dev`, `build`, `start`, `e2e`, `sample`), lockfile, `next.config.ts`, `tsconfig.json` changes, eslint config for Next and React, `.gitignore` (`.next`, `playwright-report`, `test-results`)
- `app/layout.tsx`, `app/page.tsx`, `app/reports/[audit]/[city]/[date]/page.tsx`, `app/not-found.tsx` (re-exports only, including `generateStaticParams` and `generateMetadata` from the page slices; `dynamicParams` is declared in the route file itself, because Next.js reads route config statically and rejects a re-export)
- `src/_app/` (root layout with fonts via next/font: Space Grotesk, Inter; `styles/globals.css` with the tokens as CSS custom properties, base type scale, focus ring, reduced motion)
- Final `tsconfig.json` (lib dom, `jsx`, the next plugin, include `app`, `e2e`, `next-env.d.ts`, `.next/types`); `next-env.d.ts` stays gitignored as the Next.js docs say, and `npm run typecheck` runs `next typegen` first so typecheck works before a build; ESLint flat config with `@next/eslint-plugin-next`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y` (confirm peer ranges with ESLint 10; if one does not support it, pick the supported version or report), ignores `.next/`, `next-env.d.ts`, `playwright-report/`, `test-results/`
- `server-only` dependency, imported by the entities read-model loader; client components import domain types only (`import type`), never domain values (the domain barrel pulls `node:crypto`)
- `src/shared/domain/index.ts`: export `scoreRuns` and its `RunResult` type from `metrics/runs.ts` so the read model reuses the one scoring rule (no copy)
- `src/_pages/reports/list/index.ts`, `src/_pages/reports/detail/index.ts` (stub page components that render a heading)
- `src/_pages/reports/detail/ui/` one stub component per section: `sample-banner`, `scanned`, `headline`, `baseline`, `per-question`, `who-won`, `bookability`, `label-quality`, `claims`, `demand`, `plan`, `answers`, `how-to-read`, `full-product` (each a component folder with its props in `<name>.types.ts`); the page composition `src/_pages/reports/detail/ui/report-page/` (stub) and the route functions `src/_pages/reports/detail/api/report-route.ts` (`generateStaticParams`, `generateMetadata`)
- `src/entities/report/model/report-data.ts` (`ReportData`, `ReportSummary` types), `src/entities/report/api/load-report.server.ts` (stubs `listReports(): ReportSummary[]`, `loadReport(ref: RunRef): ReportData`), `src/entities/report/index.ts`, `index.server.ts`
- `src/shared/ui/` primitives, implemented (both pages need them): `panel`, `section` (heading + id anchor), `count` (renders "x of n" with share), `data-table` (scrolls in its own container), `visually-hidden`
- `src/shared/domain/run-settings.ts`: add `audit: { brand, service, city }` and `sample: boolean` to `RunSettingsFile`; `src/stages/run/run-settings.ts` and `src/stages/run/index.ts` take `audit` and `sample` and write them; `scripts/run.ts` passes the audit and `sample: false`
- `playwright.config.ts`, `e2e/report.spec.ts` (stub that is skipped), CI job `e2e` (build, start, run Playwright; Chromium only)
- this plan file and the SPEC step 2 section
- CLAUDE.md project map: add the frontend areas (`app/`, `src/_app`, `src/_pages`, `src/entities`, `src/shared/ui`) and what each may import
Adds: `ReportData` = everything the 11 sections need, assembled from the run folder: run ref, audit display names, sample flag, manifest (run window, engines, locations, fx, costs, collected), metrics, competitors, plan (or null), app check (or null), questions (run copy), keyword groups and left-out keywords, and answers (for each answer id: question, engine, run, both turns' text, citations, labels, search ran, UK time, failure if any, and its `RunResult` from `scoreRuns`: scored or excluded with the reason, final named after hand checks, picked).
Tests: typecheck, lint, `next build` succeeds with the stubs.
Done when:
- [ ] `npm run build` and `npm run dev` work; `/` and a report route render stubs
- [ ] tokens and fonts match SPEC "Report design"; focus ring visible; reduced motion respected
- [ ] `ReportData` covers every section in SPEC "The report" (reviewer checks each item)
- [ ] the project map lists the new areas
- [ ] all checks pass, CI green

## T1 - Sample audit
Area: `scripts/`, `data/`
Goal: one command builds a realistic, clearly fictional sample run offline through the real stages.
Owns: `scripts/sample.ts`, `scripts/sample/` (fake `AnswerEngine` per engine, fake `StructuredModel` for drafter, labeller, merger and planner, fictional audit config), the generated `data/audits/clearsight-eye-test/london/**`, a sample `app-check.json`, a sample `answer-key.json` and `hand-checks.json`
Takes in: the stage functions and ports on main.
Gives back: a complete committed run folder (keywords, questions, raw, labels, competitors, eval, metrics, plan, report, app check).
Depends on: T0
Tests: none.
Done when:
- [ ] regenerating wipes the sample run folder first, then runs every stage; the result is committed (byte-for-byte repeatability is not required; timestamps are real)
- [ ] passes `confirmOutsideWindow: async () => true` so it can run at any hour
- [ ] fictional names only; fake engines and models report model id "sample" and zero cost, so nothing looks like a paid scan; uses the saved London keyword data; `sample: true`
- [ ] the data exercises every section: brand named and not, picks of the brand, competitors and "none", a no-search Gemini run, one failed turn, one hand-check disagreement, bookability 0, 1, 2 and n/a, factual claims, a must-win miss on "free eye test", demand at risk with GBP
- [ ] passes count with the real `computeMetrics`; all checks pass

## T2 - Report read model
Area: `src/entities/report/`
Goal: `listReports` and `loadReport` read the saved files through the store and assemble `ReportData`.
Owns: `src/entities/report/**` (except types fixed in T0)
Takes in: store functions, domain schemas, `RunRef`.
Gives back: `listReports(): ReportSummary[]`, `loadReport(ref): ReportData`.
Depends on: T0
Tests: none (SPEC: no page tests); typecheck and a throwaway run against T1's data once merged.
Done when:
- [ ] reads only the run folder (and lists `data/audits/*/*/*`), never config; optional files map to null
- [ ] imports `server-only`; uses `scoreRuns` from the domain for per-answer results (no copied rule)
- [ ] a missing or invalid file names the file in the thrown error
- [ ] all checks pass

## T3 - Report sections, part 1
Area: `src/_pages/reports/detail/ui/`
Goal: the finding first: sample banner, what was scanned, the headline with the dot rows, baseline line, per-question stability, who won instead.
Owns: `sample-banner`, `scanned`, `headline`, `baseline`, `per-question`, `who-won` component folders
Takes in: `ReportData` slices as props.
Depends on: T0
Tests: none.
Done when:
- [ ] headline matches SPEC "Report design" exactly (navy panel, sentence, two dot rows, hollow excluded dots, counts and percentages, aria)
- [ ] plain and weighted numbers side by side with counts and the largest question's share; per-engine table below
- [ ] who won instead: name, wins, reasons, cited domains
- [ ] scanned: brand, service, city, date, run window in UK time, models, runs, sample size, exact location given to each model, "N of M runs collected" with each exclusion count, the audit's total cost
- [ ] per-question: always, unstable, never per engine, with volume and role
- [ ] sample banner says the answers were generated offline with fake models and fictional businesses
- [ ] mobile 320px clean; keyboard and screen reader sensible; all checks pass

## T4 - Report sections, part 2
Area: `src/_pages/reports/detail/ui/`
Goal: the proof and the caveats: bookability, labelling quality, claims to check, demand at risk, action plan, raw answers, how to read, full product.
Owns: `bookability`, `label-quality`, `claims`, `demand`, `plan`, `answers` (client filter component), `how-to-read`, `full-product` component folders
Takes in: `ReportData` slices as props.
Depends on: T0
Tests: none.
Done when:
- [ ] bookability labelled "what the API answer showed" plus app check levels 3 and 4 with recording links (empty state when no app check yet)
- [ ] label quality: agreement between the code and Claude checks, answers waiting for a hand check, eval match rates (or "no answer key yet")
- [ ] demand at risk and CPC in GBP labelled estimates, "converted at X on date", "opticians near me" on its own line; must-win misses named
- [ ] plan fixes ranked, each with links to `#answer-<id>` anchors
- [ ] raw answers: every answer with both turns, citations, labels, search ran, UK time, failures shown as failures; filter by question, engine, named (client component, works without JS showing all)
- [ ] how-to-read and full-product text as in SPEC, plus Gemini has no location setting
- [ ] mobile 320px clean; all checks pass

## T5 - Pages and e2e
Area: `src/_pages/reports/`, `e2e/`
Goal: compose the list and detail pages, static params from saved reports, empty and error states, and the Playwright axe checks.
Owns: `src/_pages/reports/list/**`, `src/_pages/reports/detail/index.ts`, `src/_pages/reports/detail/ui/report-page/` (composition, `notFound()`), `src/_pages/reports/detail/api/report-route.ts` (`generateStaticParams`, `generateMetadata`), the `dynamicParams = false` line in `app/reports/[audit]/[city]/[date]/page.tsx`, `src/_pages/not-found/**`, `e2e/report.spec.ts`
Depends on: T1, T2, T3, T4
Tests: `e2e/report.spec.ts`: list and detail at 375px and 1280px, axe has no violations, headline sentence present, a plan evidence link jumps to its answer, raw answer filter works.
Done when:
- [ ] list page filters by brand, service, city; newest first; sample marked
- [ ] unknown report path gives a named not-found page; no saved reports gives an empty state that says how to create one
- [ ] `next build` statically generates every saved report; `dynamicParams = false` so nothing reads files at request time; no API routes; no env keys needed
- [ ] deletes this plan file
- [ ] all checks and e2e pass in CI
