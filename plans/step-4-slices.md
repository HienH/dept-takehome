# Step 4 slices

Spec: `SPEC.md`, "Build order" step 4 and "Step 4 decisions".
Main user flows (integration runs these end to end, offline with fakes, `npm run local`):
1. Home shows the imported Specsavers set ("Draft question set, started <date>") -> open it -> draft questions (fake drafter) -> edit one -> approve -> home shows "Questions approved <date>".
2. Approved set -> "+ Add city" -> London (saved check replay, no paid call) -> run screen -> start (fake engines) -> progress by stage -> "View report" opens the report, which names its set.
3. Approved set -> "View questions" -> "Edit as a new set" -> reword one question -> approve -> a second block with the change note.
4. New question set -> pick a city -> suggestions (fake ideas source and grouper) -> checkpoint 1 confirm -> draft -> checkpoint 2 approve.
5. App check screen for a run -> save -> the report's "In the real apps" shows it.
6. Report list -> question set filter narrows the list.
7. Without `LOCAL_AUDITS=1`, every `/audits` URL and server action is a 404 and the report pages work as before.

## Waves
- Wave 0: S0a, then S0b (foundation, each merged before the next)
- Wave 1: S1, S2, S3, S4
- Wave 2: S5, S6, S9, S10
- Wave 3: S7
- Wave 4: S8
- Wave 5: S11 (wiring)

Rules for every slice:
- A slice that changes a stage's signature updates its existing callers in `scripts/` just enough to type-check, so main stays green. The scripts are rewritten in S8 and the sample in S11; the sample script may not run correctly between S6 and S11 (CI does not run it; the committed sample data drives e2e).
- A slice that adds a top-level area updates its row in the CLAUDE.md project map in the same PR.
- Every server action under `/audits` calls `requireLocal()` first, not only the routes.
- Domain files import each other type-only where a cycle could form (`question-set.ts` <-> `questions.ts`).

## S0a - Contracts: domain and config
Goal: every shared type, schema, port, config value and stub step 4 needs, with main still green.
Owns: `src/shared/domain/{question-set,progress,locations,slug,estimate}.ts` (new), `src/shared/domain/{index,answers,questions,run-settings,audit,ports}.ts`, `src/shared/domain/rules/business-name-check.ts`, `src/shared/domain/question-set.test.ts` (new), `src/shared/config/audits/specsavers-eye-test.ts` (new), `src/shared/config/index.ts`, `src/shared/config/routes.ts`; and, only to keep them compiling, `src/shared/config/audits/specsavers-eye-test-london.ts` (kept until S0b moves its data out).
Size: ~400 lines
Adds:
- Domain schemas and types: `SetRoleSchema` ("ready" | "wider" | "leave-out"), `SetGroupSchema` {id, label, searches: string[], role, leaveOutReason: string | null, mustWin: boolean, mustWinWhy: string | null, flaggedNames: string[]}, `SetQuestionSchema` {id, groupId: string | null, text, source: "search" | "ours"}, `SetStatusSchema` ("draft" | "groups-confirmed" | "approved"), `SetApprovalSchema` {fingerprint, approvedAt, name, changeNote: string | null, operatorNote: string | null}, `QuestionSetFileSchema` {id, status, createdAt, firstCity: string | null, basedOn: string | null, suggestions: KeywordMetric[], groups, questions, approval: SetApproval | null, usage: {dataForSeoUsd: number, helper: TurnUsage | null}}; `QuestionSetRefSchema` {id, name, fingerprint}; `CitySetRefSchema` = CityRef + {setId}; `BrandSettingsSchema` = AuditConfig picked to {brand, brandSpellings, brandDomains, bookingUrlPatterns, knownBusinessNames, service}; `DataForSeoLocationSchema` {locationCode, name, parentCode: number | null, countryIso, type}; `PipelineStageSchema` ("run" | "label" | "competitors" | "count" | "plan" | "eval"); `ProgressFileSchema` {setId, startedAt, pid, stages: {stage, status: "pending" | "running" | "done" | "failed", finishedAt: string | null, error: string | null}[], finishedAt: string | null}.
- `TurnNumberSchema` becomes 1 | 2 | 3. `QuestionsFileSchema` gains optional `questionSet: QuestionSetRef`. `RunSettingsFileSchema` gains optional `questionSet: QuestionSetRef` (old run folders stay valid).
- `namesToKeepOut` takes `Pick<AuditConfig, "brandSpellings" | "knownBusinessNames">` (callers unchanged).
- Ports: `KeywordIdeasSource { ideas(seeds: string[], locationCode: number, languageCode: string): Promise<{ metrics: KeywordMetric[]; costUsd: number; fetchedAt: string; raw: unknown }> }`, `LocationSource { list(countryIso: string): Promise<DataForSeoLocation[]> }`.
- Implemented now with tests: `slugify(text)`, `auditSlugOf(brand: BrandSettings)`, `setName(approvedAt: string): string` ("Questions approved 12 Dec 2026", UK date), `draftSetName(createdAt: string)` ("Draft question set, started 10 Dec 2026"), `renderQuestionText(text, cityName)`, `auditForCity(brand: BrandSettings, city: City, set: QuestionSetFile): AuditConfig` (ready -> group, wider -> role "separate", leave-out -> leftOutKeywords with its reason, mustWin carried), `cityFromLocation(location: DataForSeoLocation, parent: DataForSeoLocation | null, defaults: { country; languageCode; timezone }): City` (region = parent name, or the city name when none).
- Stubs (throw "not implemented"; S1 fills): `fingerprintSet(set)`, `isSetUnchanged(set): boolean`, `changeNote(previous, next, previousName)`, `setQuestionProblem(text, names: string[]): string | null`, `confirmGroups(set, groups)`, `setDraftQuestions(set, questions)`, `approveSet(input: { set; previous: QuestionSetFile | null; brand: BrandSettings; limits: { maxFromSearch: number; maxOwn: number }; now: string; operatorNote: string | null }): QuestionSetFile`, `copyAsDraft(set, newId, now)`, `newSetId(now: string, taken: string[])`, `cityQuestions(input: { set; keywords: KeywordsFile; city: City }): Question[]`, `turnThreeNeeded(question: Question, turn1: { text: string; citedDomains: string[] }, brand: BrandSettings): boolean`, `estimateRunCalls(input: { questions: number; mustWin: number; runsPerQuestion: number; engines: number }): { testedCalls: number; labellerCalls: number; searchCalls: number }`.
- Config: `specsaversEyeTest: BrandSettings` (the brand file; the London city, groups and left-out searches leave config in S0b); `models.grouper: "claude-sonnet-5-5"` (added to the `satisfies` type and `ModelId`); `run.mustWinFollowUpText: "Why didn't you mention {brand}?"`; `dataForSeo = { ideasMaxSeeds: 20, ideasPerCallUsd: 0.09, volumePerCallUsd: 0.09, country: "GB", languageCode: "en", timezone: "Europe/London" }`; `savedKeywordChecks: { locationCode: number; file: string }[]` (London's file); `paths.locationsCache: "data/dataforseo/locations-gb.json"`; `localAudits = { envFlag: "LOCAL_AUDITS", progressPollMs: 3000 }`; `pipelineScripts` (the `PipelineScript` union: "preflight" | "locations" | "set-suggest" | "set-draft" | "city-add" | "audit-run"); `estimateAssumptions` (tokens per tested call, per labeller call, per grouping and drafting call, per plan and merge call); `estimateRunUsd(calls)` and `estimateHelperUsd(kind: "group" | "draft")` in `src/shared/config/pricing.ts` next to `tokenCostUsd`; `routes` gains `audits()`, `set(id)`, `newSet()`, `addCity(setId)`, `runScreen(setId, city)`, `appCheck(ref: RunRef)`.
Tests: `question-set.test.ts` for each implemented function; `estimateRunCalls` stub tested in S1.
Done when:
- [ ] every name above exists with the stated signature; stubs throw "not implemented"
- [ ] project checks, `npm run build` and e2e pass unchanged

## S0b - Contracts: store, data, scripts, spec
Goal: the store paths and set I/O, the imported first set, London's city file and the CLI moved onto them.
Owns: `src/shared/store/{paths,sets,runs}.ts`, `src/shared/config/audits/specsavers-eye-test-london.ts` (deleted), `src/shared/config/index.ts` (export cleanup), `src/entities/report/api/list-reports.server.ts` (use `listRunRefs`), `scripts/cli.ts`, `scripts/sample/audit.ts`, `package.json` (add `"local": "LOCAL_AUDITS=1 next dev"`), `.env.example`, `SPEC.md` ("Storage", "App and hosting", expected calls), `plans/step-4-slices.md`, data: `data/audits/specsavers-eye-test/london/city.json`, `data/audits/specsavers-eye-test/sets/<id>.json`.
Size: ~350 lines
Adds:
- `cityPaths` gains `citySettings` (`<city>/city.json`); `citySetPaths(ref: CitySetRef)` -> `<city>/sets/<setId>/{keywords.json, keywords.raw.json, questions.json}`; `runPaths` gains `progress`; `setPaths(auditSlug)` -> `{ setsDir, setFile(id), ideasRaw(id) }` with the raw ideas reply under `sets/raw/<id>.ideas.json`.
- `sets.ts`: `listSets(auditSlug)` (only `sets/*.json`, newest first by approvedAt then createdAt), `readSet(auditSlug, id)`, `writeSet(auditSlug, set)` (refuses to overwrite an approved set), `listCities(auditSlug): City[]`, `readCity(ref: CityRef)`, `ensureCity(auditSlug, city): CityRef` (writes `city.json` only when missing; refuses an existing `city.json` with another DataForSEO location code), `savedCheckFor(locationCode, languageCode, searches: string[]): string | null` (the saved check file that covers every search, or null; uses the domain's `SavedKeywordCheckSchema` and `savedCheckCovers`, which the replay adapter uses too).
- `runs.ts`: `listRunRefs(auditSlug?: string): RunRef[]` that skips any folder under a city not named as a date (so `<city>/sets/` is ignored). `listReports` uses it.
- Data: London `city.json` from today's config values; the imported set: the nine hand-made groups ("opticians near me" wider, the rest ready; "free eye test" must win, why: "Specsavers does NHS-funded eye tests; some searchers are only checking eligibility"), the left-out searches as leave-out groups with their reasons, no questions, status "groups-confirmed", firstCity "london", id from `createdAt` today.
- `scripts/cli.ts`: `brand` export; `cityFlag()` and `setFlag()` helpers; `audit`, `cityRef` and `runRef` stay, built for London and the imported set with `auditForCity`, until S8 replaces them. `scripts/sample/audit.ts` builds from `cli.audit` plus its overrides.
Done when:
- [x] `grep -r specsaversEyeTestLondon src scripts` is empty
- [x] a `sets/` folder under a city does not break `listReports`
- [x] project checks, `npm run build` and e2e pass unchanged

## S1 - Question set rules
Area: shared/domain
Goal: fill the question-set stubs as pure, tested business rules.
Owns: `src/shared/domain/question-set.ts` (stub bodies), `src/shared/domain/estimate.ts` (stub body), their tests
Rules:
- `fingerprintSet`: sha256 of a stable JSON of groups (id, label, searches, role, mustWin, mustWinWhy) and questions (id, groupId, text, source); `isSetUnchanged`: approved and fingerprint matches.
- `setQuestionProblem`: text must contain "{city}" and no name from `names` (via `findBusinessNames`).
- `confirmGroups`: draft -> groups-confirmed; for a set with `basedOn`, refuses searches not in the original.
- `setDraftQuestions`: only on groups-confirmed.
- `approveSet`: refuses unless groups-confirmed; every ready or wider group has exactly one search question; at most `limits.maxFromSearch` search and `limits.maxOwn` own questions; every text passes `setQuestionProblem` against `namesToKeepOut(brand)`; own questions have `groupId` null; refuses new searches for a copied set. Sets status, approval (name via `setName`, fingerprint, change note: null for the first set, else `changeNote`).
- `changeNote`: by question id and group id, e.g. "1 reworded, 1 added since 10 Dec"; also removed, role changed, must win changed.
- `copyAsDraft`: status groups-confirmed, `basedOn` set, approval null, same groups and questions.
- `cityQuestions`: each search question -> `Question` with rendered text, volume and low confidence from the city's keywords, role from `roleFor` (wider -> separate), mustWin from the group; own questions counted. Groups missing from the city's keywords (all left out there) are skipped.
- `turnThreeNeeded`: must-win question and neither `mentionsBrand` on the text nor a cited domain on a brand domain.
- `newSetId`: UK date `YYYY-MM-DD`, suffixed `-2`, `-3` when taken.
- `estimateRunCalls`: tested calls = questions x engines x runs x 2 + mustWin x engines x runs (worst case turn 3); labeller calls = questions x engines x runs; search calls = tested turn 1 calls.
Depends on: S0a, S0b
Tests: every rule above, including each refusal and each change-note case.
Size: ~350 lines
Done when:
- [ ] no stub throws
- [ ] project checks pass

## S2 - DataForSEO ideas and locations
Area: providers
Goal: adapters for keyword suggestions and the GB locations list.
Owns: `src/providers/dataforseo/{ideas,locations}.ts` (new), `src/providers/dataforseo/index.ts`
Gives back: `createDataForSeoIdeas(creds): KeywordIdeasSource` (POST `keywords_data/google_ads/keywords_for_keywords/live`, body `[{ keywords, location_code, language_code }]`, status 20000 checks as in `response.ts`, cost from the response); `createDataForSeoLocations(creds): LocationSource` (GET `keywords_data/google_ads/locations/<country lowercase>`, free). Retries happen in the stage via `withRetry`, not in the adapter.
Depends on: S0a
Tests: none (no API tests, per CLAUDE.md); a zod schema validates each response.
Size: ~200 lines
Done when:
- [ ] both adapters return domain shapes only and are imported only from `scripts/`
- [ ] project checks pass

## S3 - Report shows its set, turn 3 and the set filter
Area: entities/report, _pages/reports
Goal: reports name their set, link the other cities run with it, show must-win turn 3 hints, and the list filters by set.
Owns: `src/entities/report/**`, `src/_pages/reports/**`
Gives back: `ReportSummary.questionSet: QuestionSetRef | null`; `ReportData.questionSet`, `ReportData.sameSetReports: ReportSummary[]` (same audit and set id; other dates of the same city included); `ReportAnswer.whyNotNamed: WhyNotNamed | null` with `WhyNotNamed = { kind: "reply"; turn: ReportTurn } | { kind: "failed"; failure: FailedTurnFile }` (the turn 3 reply, else its latest failure; turn 3 failures are not in `failures`, so they never show as a turn 1 or 2 failure).
Detail: the scan line and scan tab name the set; the scan tab links the other cities with the same set; the actions tab's must-win line lists turn 3 replies as "a hint, not proof"; turn 3 is never counted or shown as a labelled turn; the list page gains a client question set filter on `FilterPanel` and `SelectField` ("All question sets", each set name, and "No question set" only when some report has none).
Depends on: S0a, S0b
Tests: none (pages); e2e in S11.
Size: ~350 lines
Done when:
- [ ] the sample report renders as before apart from the filter
- [ ] a turn 3 raw file in a run folder changes no count
- [ ] project checks pass

## S4 - Local runner and the question-set read model
Area: shared (new `src/shared/local/`), entities (new `src/entities/question-set/`)
Goal: the local-only guard, the script starter, and the read model the `/audits` pages use.
Owns: `src/shared/local/**`, `src/entities/question-set/**`, their CLAUDE.md map rows
Gives back:
- `src/shared/local`: `isLocalAudits()`, `requireLocal()` (`notFound()` when off), `runScript(name: PipelineScript, args: string[]): Promise<{ ok: boolean; output: string }>` (awaits `npm run <name> -- ...args`; env is inherited, never put on the command line or logged), `startDetached(name, args, logFile): Promise<number>` (npm's pid, once started; rejects when it cannot start), `isRunning(pid): boolean`.
- `src/entities/question-set` (types in `index.ts`, loaders in `index.server.ts`): `HomeBlock { set: QuestionSetFile; name: string; rows: { city: City; ref: RunRef; hasReport: boolean }[] }` (rows newest first), `loadHome(): HomeBlock[]` (blocks newest first; a draft uses `draftSetName`), `loadSet(id): QuestionSetFile | null` (null for an unknown id or one that is not a slug), `loadCities()`, `loadLocations(): DataForSeoLocation[] | null`, `RunStatus { progress: ProgressFile | null; running: boolean }`, `loadRunStatus(ref: RunRef): RunStatus | null`, `loadAppCheck(ref: RunRef): AppCheckFile | null` (`[]` when none is saved). Both return null for a ref that is not one of `listRunRefs(auditSlug)` (city must be a slug), so a page can 404. Uses `listRunRefs`. `runPaths` gains `runLog` (`<date>/run.log`), the log file `startDetached` is given.
Depends on: S0a, S0b
Tests: none (I/O only).
Size: ~250 lines
Done when:
- [ ] `requireLocal()` 404s with the flag unset
- [ ] project checks pass

## S5 - Sets stage
Area: stages (new `src/stages/sets/`)
Goal: the paid steps of a set: suggestions plus grouping, and question drafting; and the free locations refresh.
Owns: `src/stages/sets/**` (its own grouping and drafting prompts; the set drafter writes "{city}"), its CLAUDE.md map note
Gives back: `runSuggestStage(input: { brand: BrandSettings; city: City; seeds: string[]; ideas: KeywordIdeasSource; grouper: StructuredModel; auditSlug: string; now: string }): Promise<QuestionSetFile>` (status draft; raw reply saved write-once to `setPaths().ideasRaw`; the grouper groups, suggests roles, flags searches that name a business, suggests must win and why; `findBusinessNames` with `namesToKeepOut` is a backstop that forces leave-out); `runDraftSetStage(input: { brand; auditSlug; setId; drafter: StructuredModel }): Promise<QuestionSetFile>` (one {city} question per ready or wider group, validated with `setQuestionProblem`, rejected replies retried with the reason; keeps own questions; brand never sent); `refreshLocations(input: { source: LocationSource; country: string }): Promise<DataForSeoLocation[]>` (writes the cache). Every outside call via `withRetry`.
Depends on: S1
Tests: none (stage); rules are tested in S1.
Size: ~350 lines
Done when:
- [ ] the brand is never sent to the grouper or drafter
- [ ] an invalid AI reply is retried, never saved
- [ ] project checks pass

## S6 - City stages: volumes and city questions
Area: stages (`src/stages/keywords/`, `src/stages/questions/`), plus caller fixes in `scripts/keywords.ts`, `scripts/sample.ts`
Goal: a city's volumes for a set, and that city's questions built from the approved set without AI.
Gives back: `runKeywordsStage(input: { audit: AuditConfig; ref: CitySetRef; source; fx })` writing to `citySetPaths` (otherwise as is); `buildCityQuestions(input: { brand: BrandSettings; city: City; set: QuestionSetFile; ref: CitySetRef }): QuestionsFile` (refuses unless `isSetUnchanged`; uses `cityQuestions`; writes `questions.json` with `approval = { hash: hashQuestions(...), approvedAt: set.approval.approvedAt }`, `questionSet`, `flaggedKeywords` from the set's flagged groups, `drafterModel` and `promptVersion` "question-set", `draftUsage: null`). The old per-city drafting stays untouched; S11 deletes it.
Depends on: S1
Tests: none (stage); `cityQuestions` is tested in S1.
Size: ~200 lines
Done when:
- [ ] no city questions file is written for an unapproved or changed set
- [ ] project checks pass

## S7 - Run stage: set lock and must-win turn 3
Area: stages (`src/stages/run/`), plus caller fixes in `scripts/run.ts`, `scripts/sample.ts`
Goal: a run asks one approved set's city questions, records the set, and adds turn 3 where needed.
Takes in: `runAnswersStage` input gains `setRef: CitySetRef` and `brand: BrandSettings`.
Detail: `loadApprovedQuestions` reads `citySetPaths(...).questions`, re-checks `isSetUnchanged` on the set file and refuses a run folder whose `run-settings.json` names another set; `run-settings.json` saves `questionSet`; `freezeRunInputs` copies keywords from `citySetPaths`; turn 3 is collected after turn 2 when `turnThreeNeeded`, with `run.mustWinFollowUpText` (brand put in) and tools re-sent as on turn 2 (the engine's `followUp`); `pendingJobs` resumes a missing turn 3; `expectedCalls` counts turn 3; turn 3 counts against the call cap and in cost and calls, nowhere else (label, count and plan already ignore it; no change there).
Depends on: S1, S6
Tests: none (stage); `turnThreeNeeded` and `estimateRunCalls` are tested in S1.
Size: ~250 lines
Done when:
- [ ] a run refuses an unapproved or changed set and a second set on the same day
- [ ] a restart collects a missing turn 3
- [ ] project checks pass

## S8 - Scripts
Area: scripts
Goal: every screen action has a script; existing scripts take `--city` and `--set`.
Owns: `scripts/**` except `scripts/sample*`, `package.json` scripts block
Gives back (names = `PipelineScript`): `locations` (free, writes the cache); `set-suggest --location <code> --seeds "<a>|<b>" --yes` (`ensureCity` via `cityFromLocation`, then `runSuggestStage`); `set-draft --set <id> --yes`; `city-add --set <id> --location <code> [--refresh] --yes` (`ensureCity`; volumes from `savedCheckFor` when it covers every search, else live; then `buildCityQuestions`); `audit-run --set <id> --city <slug> [--date] [--outside-window-ok]` (run, label, competitors, count, plan, and eval when an answer key exists, writing `progress.json` after each stage; refuses while another is running via `isRunning`); `run`, `label`, `competitors`, `count`, `plan`, `eval` take `--city` (and `run` takes `--set`). Paid calls need `--yes` or an interactive yes. The old `keywords` and `questions` scripts are removed; `cli.ts` loses `audit`/`cityRef`.
Depends on: S2, S4, S5, S6, S7
Tests: none (CLI entry points).
Size: ~400 lines
Done when:
- [ ] no script reads a hard-coded city or set
- [ ] project checks pass

## S9 - Home and question set pages
Area: _pages (new `src/_pages/audits/home`, `src/_pages/audits/set`), their app routes and map rows
Goal: the home blocks and every state of one set.
Owns: `src/_pages/audits/home/**`, `src/_pages/audits/set/**`, `app/audits/page.tsx`, `app/audits/sets/[setId]/page.tsx`
Detail: home per SPEC step 4 (blocks newest first: set name, "View questions", one row per city run with date and "View report", "+ Add city" on approved sets, "New question set" at the bottom; no results). Set page by status: draft = checkpoint 1 (groups, roles, must win and why, confirm); groups-confirmed = "Write questions" (cost confirm, runs `set-draft`) then checkpoint 2 editor (texts, own questions up to the limit, role and must win for copied sets, optional note, approve); approved = read-only with "Edit as a new set". Free edits call the S1 rules and `writeSet` in server actions; paid steps call `runScript` after a confirm showing `estimateHelperUsd`. Routes `force-dynamic`.
Depends on: S1, S4
Tests: none (pages); e2e in S11.
Size: ~400 lines
Done when:
- [ ] an approved set cannot be changed from the page
- [ ] every server action and route 404s without the flag
- [ ] project checks pass

## S10 - New set, add city, run and app check screens
Area: _pages (new `src/_pages/audits/{new-set,add-city,run,app-check}`), their app routes
Owns: those slices and `app/audits/sets/new/page.tsx`, `app/audits/sets/[setId]/cities/new/page.tsx`, `app/audits/sets/[setId]/cities/[city]/page.tsx`, `app/audits/runs/[city]/[date]/app-check/page.tsx`
Detail: city picker over the locations cache ("Load city list" runs `locations` when missing); new set: seeds (default the service), cost confirm, runs `set-suggest`, goes to the set page; add city: estimate (zero when `savedCheckFor` covers it), confirm, runs `city-add`, goes to the run screen; run screen: preflight result (`preflight`, never `--live`), estimate from `estimateRunCalls` + `estimateRunUsd` (tested calls with worst-case turn 3, search fees, labeller, merge and plan calls), the UK window from `ukNow` with a second confirm outside it, start and "Resume" (`startDetached("audit-run", ..., runPaths(ref).runLog)`), when `progress` is null and nothing is running after a start, the tail of `runPaths(ref).runLog`, so a crash before the first progress write is visible, progress by stage polled every `localAudits.progressPollMs` by a small client component calling `router.refresh()`, the report link once the chain finishes; app check: ChatGPT and Gemini, two yes/no each, recording URL and date, saved to the run's `app-check.json`. Local mode runs `next dev` (`npm run local`), so new report pages render.
Depends on: S1, S4
Tests: none (pages); e2e in S11.
Size: ~400 lines
Done when:
- [ ] nothing paid starts without a confirm click showing the estimate
- [ ] reloading the run screen mid-run shows the same progress
- [ ] project checks pass

## S11 - Wiring
Area: scripts/sample, data, e2e, CLAUDE.md
Owns: `scripts/sample.ts`, `scripts/sample/**`, `data/audits/clearsight-eye-test/**` (regenerated), `e2e/**`, `playwright.config.ts`, `CLAUDE.md` (project map check), `SPEC.md` decision 12 wording if needed, `plans/step-4-slices.md` (deleted); removal of the old per-city drafting (`runQuestionsStage`, `approveQuestions`, `src/stages/questions/{draft,prompt,approve,search-question}.ts` where unused).
Detail: the sample builds a fictional sample set (fake grouper and drafter), approves it, adds London from the saved check and runs every stage with fake engines, including one must-win turn 3; the "Sample data" banner stays. e2e: `/audits` 404 without the flag; a second Playwright project with `LOCAL_AUDITS=1` runs axe at 320/375/1280 over home, set, add city, run and app check pages with the sample; report list filter; report names its set. Then run main user flows 1 to 7 by hand with fakes and fix what breaks.
Depends on: all
Done when:
- [ ] `npm run sample` regenerates the sample with a set
- [ ] the project map lists `src/shared/local`, `src/entities/question-set`, `src/_pages/audits`, `src/stages/sets`
- [ ] plan file deleted
- [ ] project checks, build and e2e pass
