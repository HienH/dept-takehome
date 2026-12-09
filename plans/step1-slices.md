# Step 1 (pipeline scripts) slices

Spec: `SPEC.md` (all of it, including "Decisions from the spec check" and "Code standards"). Map: `CLAUDE.md`.
Main user flows (run end to end at integration, live calls only with the operator's OK):
1. `keywords --source saved` (replays `data/keyword-check/london-2026-12-09.json`) -> `keywords.json` with groups, left-out reasons, GBP CPC and the FX rate.
2. `questions` -> drafted `questions.json`; operator edits; `questions --approve` saves the hash.
3. `run` (1 question, then full) -> raw turn files; restart with `--date` redoes only failed or missing items.
4. `label` -> `competitors` -> `eval` (against `answer-key.json`, prints and saves the match rates) -> `count` -> `plan` -> `count` again (so `report.json` includes the plan's cost).

Ownership: S0 creates every stub file; after S0 merges, only the slice that owns a file edits it.

Reference code: `plans/keyword-check.reference.ts` (existing DataForSEO call, zod response schema, location code). Delete it with this plan file in S11.

## Waves
- Wave 0 (foundation): S0
- Wave 1: S1, S2, S3, S4, S5, S6
- Wave 2: S7, S8, S9, S10
- Wave 3 (wiring): S11

## S0 - Contracts
Goal: the repo skeleton, every shared type, port, config value and a stub for every public function, so later slices only fill in bodies.
Owns:
- `package.json`, lockfile, `tsconfig.json` (strict), `vitest.config.ts`, `.gitignore` (`.env.local`, `node_modules`), `.env.example` (names only: DATAFORSEO_LOGIN, DATAFORSEO_PASSWORD, OPENAI_API_KEY, GEMINI_API_KEY, ANTHROPIC_API_KEY)
- `src/shared/domain/`: `audit.ts`, `keywords.ts`, `questions.ts`, `answers.ts`, `labels.ts`, `competitors.ts`, `metrics.ts`, `plan.ts`, `eval.ts`, `manifest.ts`, `app-check.ts`, `ports.ts`, `index.ts`
- `src/shared/domain/rules/`: `brand-match.ts`, `business-name-check.ts`, `bookability.ts`, `question-role.ts` (stubs)
- `src/shared/domain/metrics/compute-metrics.ts` (stub)
- `src/shared/config/index.ts`, `src/shared/config/audits/specsavers-eye-test-london.ts`
- `src/shared/lib/`: `retry.ts`, `call-budget.ts`, `run-window.ts`, `pool.ts`, `env.ts` (stubs)
- `src/shared/store/`: `paths.ts`, `json-file.ts`, `audit-store.ts` (stubs)
- `src/providers/{dataforseo,openai,gemini,claude,fx}/index.ts` (stub factories)
- `src/stages/{keywords,questions,run,label,competitors,count,plan}/index.ts` (stubs; eval lives in `src/stages/label/` because it reruns the labeller)
- this plan file and `SPEC.md`, `CLAUDE.md` (first commit)
Adds:
- Dependencies: `zod` (v4), `openai` (v7), `@google/genai`, `@anthropic-ai/sdk`, `dotenv`; dev: `typescript`, `tsx`, `vitest`, `@types/node`. npm scripts: `typecheck`, `test`, `preflight` (stub script path), one per stage (`keywords`, `questions`, `run`, `label`, `competitors`, `count`, `plan`, `eval`) pointing at `scripts/<stage>.ts` created in S11.
- Zod schemas and inferred types (schema name `XSchema`, type `X`):
  - `audit.ts`: `AuditConfig` (brand, brandSpellings, brandDomains, bookingUrlPatterns, knownBusinessNames, service, city: { name, country, region, timezone, dataForSeoLocationCode, languageCode }, keywordGroups: { id, label, keywords[], role?: "separate", mustWin? }[], leftOutKeywords: { keyword, reason }[]), `AuditRef` (auditSlug, city, date).
  - `keywords.ts`: `KeywordMetric` (keyword, volume: number | null, cpcUsd: number | null, competition), `FxRate` (usdToGbp, date, source), `KeywordGroupResult` (id, label, keywords: KeywordMetric[], volume: number | null, cpcUsd, cpcGbp, lowConfidence), `LeftOutKeyword` (keyword, volume, reason), `KeywordsFile` (source, fetchedAt, locationCode, fx, groups, leftOut, usage: { dataForSeoUsd, fxCalls }).
  - `questions.ts`: `QuestionRole` ("weighted" | "counted" | "separate"), `Question` (id, text, groupId | null, source: "search" | "ours", role, volume | null, lowConfidence, mustWin), `QuestionsFile` (questions, flaggedKeywords: { keyword, matched }[], approval: { hash, approvedAt } | null, draftUsage: TurnUsage | null).
  - `answers.ts`: `EngineId` ("chatgpt" | "gemini"), `Citation` (url, domain, title, resolved), `TurnUsage` (inputTokens, outputTokens, reasoningTokens, searchCalls, costUsd, searchCostEstimated), `Continuation` (`{ engine: "chatgpt"; responseId }` | `{ engine: "gemini"; history: unknown[] }`, the Gemini history holding both the user question and the model reply), `EngineTurn` (text, citations, searchRan, searchQueries, usage, locationSent: unknown | null, modelId, modelReported, continuation: Continuation, raw: unknown), `RawTurnFile` (answerId, questionId, engine, run, turn: 1 | 2, ukDateTime, prompt, attempts, turn: EngineTurn) saved in `raw/` only on success, `FailedTurnFile` (answerId, turn, ukDateTime, attempts, error) saved in `failures/` with a timestamp in the name, helpers `answerId(questionId, engine, run)`, `rawFileName(questionId, engine, run, turn)`, `failureFileName(..., ukDateTime)`.
  - `labels.ts`: `Turn1Label` (brandNamedCode, brandNamedAi, brandCitedCode, needsHandCheck, businesses: string[], bookabilityFromUrls: 0 | 1 | 2, claims: { text, kind: "hours" | "price" | "service" }[]), `Turn2Label` (pick: string | "none", pickIsBrand, reasons: string[]), `LabelFile` (answerId, labellerModel, promptVersion, labelledAt, usage: TurnUsage, result: { ok: true; turn1; turn2: Turn2Label | null } | { ok: false; error }), `AiLabelSchema` (what Claude returns: businesses, brandNamed, claims, pick, reasons), `HandChecksFile` ({ answerId, brandNamed }[]; a missing file means empty). Bookability "n/a" is applied in `computeMetrics` after hand checks, from the final "named" value.
  - `competitors.ts`: `CompetitorsFile` (chains: { name, spellings[] }[], mergeModel, usage: TurnUsage).
  - `metrics.ts`: `Rate` (count, total, share), `MetricsFile` (headline: { named, picked } x { plain, weighted } with largestWeightShare, perEngine, perQuestion stability "always" | "unstable" | "never" per engine, baseline: { picked, total, winners: { name, count }[] }, whoWonInstead (name, count, reasons, domains), demandAtRisk per question and total (volume, gbp), widerDemand, mustWinMisses (answer ids), collected and excluded counts by reason, labelAgreement, evalScore | null, cost: { testedUsd, helperUsd, calls }).
  - `plan.ts`: `PlanFile` (fixes: { rank, title, detail, horizon: "quick" | "medium" | "long", evidence: answerId[] }[], model, promptVersion, createdAt, usage: TurnUsage).
  - `eval.ts`: `AnswerKeyFile` ({ answerId, brandNamed, pick, bookability }[]), `EvalResult` (brandNamed, pick, bookability as Rate, labellerModel, promptVersion, ranAt, usage: TurnUsage).
  - `questions.ts` also: `hashQuestions(questions: Question[]): string` (pure, stub).
  - `manifest.ts`: `RunManifest` (report.json: auditRef, runWindow { firstUk, lastUk }, engines { engine, modelId, locationSent }[], runsPerQuestion, questionCount, fx, collected, costs).
  - `app-check.ts`: `AppCheckFile` ({ app, level3: "pass" | "fail", level4: "pass" | "fail", date, recordingUrl }[]).
- `ports.ts` (interfaces, no zod):
  - `KeywordVolumeSource { fetch(keywords: string[], locationCode: number, languageCode: string): Promise<{ metrics: KeywordMetric[]; costUsd: number; raw: unknown }> }`
  - `AnswerEngine { id: EngineId; firstTurn(question: string): Promise<EngineTurn>; followUp(previous: EngineTurn, text: string): Promise<EngineTurn> }`
  - `StructuredModel { modelId: string; generate<T>(input: { system: string; prompt: string; schema: z.ZodType<T>; name: string }): Promise<{ value: T; usage: TurnUsage }> }`
  - `FxRateSource { usdToGbp(): Promise<FxRate> }`
- Config (`src/shared/config/index.ts`): engines (chatgpt `gpt-6-luna`, gemini `gemini-4-hydrogen`), drafter `gpt-6.2-astra`, labeller and merge `claude-sonnet-5-5`, planner `claude-opus-5-5`, prices per model and per search (from SPEC, with doc URLs and check date in comments), runsPerQuestion 3, callCap 300, retry { tries: 3, waitMs }, concurrency 3, timeoutMs, runWindow { startHour: 10, endHour: 16, days Mon to Fri, tz Europe/London }, follow-up text, maxQuestionsFromSearch 10, maxOwnQuestions 5, weightedMinVolume 50, lowConfidenceVolume 10, prompt versions. The ChatGPT `user_location` payload is built from `AuditConfig.city`, never hard-coded.
- Audit config `specsavers-eye-test-london.ts`: city London, GB, region London, timezone Europe/London, location code 1006886, language en; the London groups, roles and left-out keywords exactly as in SPEC; spellings "specsavers", "spec savers"; domain `specsavers.co.uk`; booking URL patterns verified by the builder against the live Specsavers site (record the URL checked and the date in a comment); knownBusinessNames (major UK optician chains, for the keyword filter).
- Stub signatures (body throws "not implemented"):
  - rules: `normalise(text): string`, `mentionsBrand(text, spellings): boolean`, `citesBrandDomain(citations, domains): boolean`, `findBusinessNames(text, names): string[]`, `checkQuestionText(text, names): { ok: boolean; matched: string[] }`, `scoreBookabilityFromUrls(input: { urls: string[]; brandDomains: string[]; bookingUrlPatterns: string[] }): 0 | 1 | 2`, `extractUrls(text): string[]`, `roleFor(volume: number | null, source, separate: boolean): QuestionRole`, `isLowConfidence(volume: number | null): boolean`
  - metrics: `computeMetrics(input: { questions: Question[]; labels: LabelFile[]; raws: RawTurnFile[]; failures: FailedTurnFile[]; handChecks: HandChecksFile; competitors: CompetitorsFile; groups: KeywordGroupResult[]; evalResult: EvalResult | null; helperUsage: TurnUsage[]; brand: string; brandSpellings: string[] }): MetricsFile`
  - lib: `withRetry<T>(fn: () => Promise<T>, opts?: { tries?: number; waitMs?: number; onAttempt?: () => void }): Promise<T>` (rethrows with the attempt count), `createCallBudget(cap: number, used: number): { take(): void; used(): number }` (take throws `CallCapReached`), `ukNow(): { iso: string; date: string; inWindow: boolean }`, `runPool<T>(items: T[], limit: number, worker: (item: T) => Promise<void>): Promise<void>`, `requireEnv(names: string[]): Record<string, string>`
  - store: `auditPaths(ref: AuditRef)` (every file in SPEC storage plus `failures/`, `hand-checks.json`, `answer-key.json`, `eval.json`, the run copy of `questions.json`), `readJson<T>(path, schema): T`, `readJsonOr<T>(path, schema, fallback): T`, `writeJson<T>(path, schema, value): void`, `writeOnce<T>(path, schema, value): void` (throws if the file exists), `listRawTurns(ref): RawTurnFile[]`, `listFailures(ref): FailedTurnFile[]`, `listLabels(ref): LabelFile[]`
  - label: `labelAnswer(input: { turn1: RawTurnFile; turn2: RawTurnFile | null; audit: AuditConfig; labeller: StructuredModel }): Promise<LabelFile>` in `src/stages/label/label-answer.ts`, used by both `runLabelStage` and `runEvalStage`
  - providers: `createDataForSeoLive(creds): KeywordVolumeSource`, `createDataForSeoSaved(filePath): KeywordVolumeSource`, `createChatGptEngine(apiKey): AnswerEngine`, `createGeminiEngine(apiKey): AnswerEngine`, `createOpenAiStructured(apiKey, modelId): StructuredModel`, `createClaudeStructured(apiKey, modelId): StructuredModel`, `createFrankfurterFx(): FxRateSource`
  - stages (each takes its ports as arguments): `runKeywordsStage({ audit, ref, source, fx })`, `runQuestionsStage({ audit, ref, drafter })`, `approveQuestions(ref)`, `runAnswersStage({ ref, engines, budget, confirmOutsideWindow })`, `runLabelStage({ audit, ref, labeller })`, `runCompetitorsStage({ ref, merger })`, `runCountStage({ audit, ref })`, `runPlanStage({ ref, planner })`, `runEvalStage({ audit, ref, labeller })`
Tooling: load the `/bootstrap` skill and apply only what a scripts-only TypeScript repo needs now: strict TS, Prettier, ESLint, and a GitHub Actions CI workflow running typecheck, lint and tests on PRs and `main` (no keys in CI). Playwright, axe, Lighthouse and Next-specific pieces wait for step 2. The repo is public and is read by interviewers: keep config minimal and readable.
Tests: `npx tsc --noEmit` passes (the audit config is typed with `satisfies AuditConfig`).
Size: ~450 lines (schemas and config; no logic).
Done when:
- [ ] every type, port and signature above exists under the exact name and path
- [ ] the audit config parses and its group volumes match SPEC (6,260 weighted total is reachable from the saved London response)
- [ ] the booking URL pattern comment names the page checked and the date
- [ ] no logic beyond schemas, config and stubs
- [ ] typecheck and tests pass

## S1 - Shared lib and store
Area: `src/shared/lib/`, `src/shared/store/`
Goal: the one retry wrapper, call budget, UK clock and window, pool, env loading, and zod-validated JSON storage.
Owns: `src/shared/lib/*.ts`, `src/shared/store/*.ts`
Takes in: `AuditRef`, every `*Schema` from domain, config retry, window and paths values.
Gives back: the S0 signatures, filled in.
Depends on: S0
Tests: none required by SPEC.
Size: ~250 lines
Done when:
- [ ] `withRetry` tries 3 times with the configured wait, then rethrows the last error with the attempt count
- [ ] `writeOnce` refuses to overwrite; every read and write validates with the schema
- [ ] `ukNow` uses Europe/London (DST-correct) and `inWindow` matches 10:00 to 16:00 Mon to Fri
- [ ] `requireEnv` names missing keys and never prints values
- [ ] paths follow SPEC storage layout, with `city/` under the date folder
- [ ] project checks pass

## S2 - Domain rules
Area: `src/shared/domain/rules/`
Goal: brand matching, the business-name check, bookability scoring and question roles as pure functions.
Owns: `src/shared/domain/rules/*.ts`, `src/shared/domain/rules/*.test.ts`
Takes in: `Citation`, `QuestionRole`, `Turn1Label` (domain).
Gives back: the S0 rule signatures, filled in.
Depends on: S0
Tests (only what SPEC asks for): `brand-match.test.ts` (case, punctuation, "spec savers", word boundaries, possessives, branch names like "Specsavers Opticians - Oxford St"), `business-name-check.test.ts` (flags brand and known names, passes clean questions, "NHS" not flagged).
Size: ~250 lines with tests
Done when:
- [ ] named = text only; domain match is a separate function
- [ ] bookability from URLs follows SPEC decision 9 (2 booking pattern, 1 brand domain, 0 none)
- [ ] role: separate wins, "ours" is counted, volume >= 50 weighted, under 50 or null counted; volume 10 is low confidence
- [ ] project checks pass

## S3 - Domain metrics
Area: `src/shared/domain/metrics/`
Goal: every number in SPEC "Numbers", as one pure `computeMetrics`.
Owns: `src/shared/domain/metrics/*.ts`, `src/shared/domain/metrics/*.test.ts`
Takes in: the `computeMetrics` input types (domain).
Gives back: `MetricsFile`.
Depends on: S0
Tests: `compute-metrics.test.ts` with small hand-built fixtures: plain and weighted rates with counts, largest weight share, each exclusion reason (separate, no search, failed, waiting for hand check), hand check overriding (including bookability turning from "n/a" to the URL score), pick "none", tested and helper cost totals, per-question stability per engine, baseline winners via chain merge, demand at risk weighted only with GBP, must-win misses, label agreement.
Size: ~400 lines with tests
Done when:
- [ ] weighted rate uses SPEC decision 3
- [ ] exclusions follow SPEC decision 2 and are each counted
- [ ] no I/O, no clock
- [ ] project checks pass

## S4 - Keyword and FX providers
Area: `src/providers/dataforseo/`, `src/providers/fx/`
Goal: two `KeywordVolumeSource` adapters (live and saved response) and the Frankfurter `FxRateSource`.
Owns: `src/providers/dataforseo/*.ts`, `src/providers/fx/*.ts`
Takes in: `KeywordVolumeSource`, `FxRateSource`, `KeywordMetric`, `FxRate`.
Gives back: `createDataForSeoLive`, `createDataForSeoSaved`, `createFrankfurterFx`.
Depends on: S0
Tests: none (API calls).
Size: ~200 lines
Done when:
- [ ] both DataForSEO adapters share one response schema and one mapper (taken from `plans/keyword-check.reference.ts`)
- [ ] a keyword missing from the response maps to volume null ("no data"), never 0
- [ ] no retry around the port call inside adapters (stages wrap it); adapters retry only their own sub-calls
- [ ] project checks pass

## S5 - OpenAI providers
Area: `src/providers/openai/`
Goal: the ChatGPT `AnswerEngine` and the OpenAI `StructuredModel` (drafter).
Owns: `src/providers/openai/*.ts`
Takes in: `AnswerEngine`, `StructuredModel`, `EngineTurn`, `TurnUsage`, config engine and price values.
Gives back: `createChatGptEngine`, `createOpenAiStructured`.
Depends on: S0
Tests: none (API calls).
Size: ~250 lines
Done when:
- [ ] Responses API with web_search, user_location built from `AuditConfig.city` (the factory takes it), `include` sources; turn 1 `tool_choice: "required"`, turn 2 `"auto"` via `previous_response_id`, tools re-sent
- [ ] `searchRan` from completed `web_search_call` items; citations from `url_citation`; domain from URL
- [ ] usage and cost from `usage` plus search calls x price; `locationSent` is the exact payload
- [ ] structured output via `zodTextFormat`; invalid output throws
- [ ] builder reads the current OpenAI docs before coding and notes any difference from SPEC
- [ ] project checks pass

## S6 - Gemini and Claude providers
Area: `src/providers/gemini/`, `src/providers/claude/`
Goal: the Gemini `AnswerEngine` and the Claude `StructuredModel`.
Owns: `src/providers/gemini/*.ts`, `src/providers/claude/*.ts`
Takes in: `AnswerEngine`, `StructuredModel`, `EngineTurn`, `Citation`, `withRetry` (signature from S0), config values.
Gives back: `createGeminiEngine`, `createClaudeStructured`.
Depends on: S0
Tests: none (API calls).
Size: ~300 lines
Done when:
- [ ] Gemini: `googleSearch` tool on both turns, turn 2 rebuilt from `Continuation.history` alone (works after a restart), `locationSent` null, `searchRan` from non-empty `webSearchQueries`, search cost marked estimated
- [ ] redirect uris resolved to the final URL through `withRetry`; on failure follows SPEC decision 11
- [ ] Claude: structured output validated with zod, invalid reply throws (the stage retries); builder uses the `claude-api` skill for the current syntax
- [ ] builder reads the current Gemini docs before coding and notes any difference from SPEC
- [ ] project checks pass

## S7 - Keywords and questions stages
Area: `src/stages/keywords/`, `src/stages/questions/`
Goal: KEYWORDS, FILTER, DRAFT and approval.
Owns: `src/stages/keywords/*.ts`, `src/stages/questions/*.ts` (prompt text in `src/stages/questions/prompt.ts`)
Takes in: ports `KeywordVolumeSource`, `FxRateSource`, `StructuredModel`; `AuditConfig`, store, rules `checkQuestionText`, `findBusinessNames`, `roleFor`.
Gives back: `keywords.json` (`KeywordsFile`), `questions.json` (`QuestionsFile`), `runKeywordsStage`, `runQuestionsStage`, `approveQuestions`.
Depends on: S1, S2, S4 (S5 only at integration; the stage takes the port)
Tests: none beyond S2.
Size: ~300 lines
Done when:
- [ ] group volume is the sum of its keywords; null stays null; group CPC is the volume-weighted average, in USD and GBP, with the FX rate saved; `lowConfidence` from `isLowConfidence`
- [ ] drafter sorts groups by booking intent before drafting
- [ ] flagged keywords saved with the matched name; left-out keywords saved with reasons
- [ ] drafter gets groups only (never the brand); output re-checked in code, a question failing `checkQuestionText` is rejected and redrafted through the retry wrapper
- [ ] at most 10 questions from search data; existing "ours" questions are kept on redraft
- [ ] `approveQuestions` saves `hashQuestions(...)` per SPEC decision 14; drafting usage saved in `draftUsage`
- [ ] project checks pass

## S8 - Run stage
Area: `src/stages/run/`
Goal: RUN and SAVE: every question x engine x 3 runs, two turns, resumable, capped.
Owns: `src/stages/run/*.ts`
Takes in: port `AnswerEngine`; store, lib (`withRetry`, call budget, `ukNow`, `runPool`), `QuestionsFile`, `RawTurnFile`.
Gives back: raw turn files, `runAnswersStage`.
Depends on: S1
Tests: none.
Size: ~250 lines
Done when:
- [ ] refuses to start unless `hashQuestions` matches the approval; copies approved questions into the run folder
- [ ] outside the window: warns and asks via `confirmOutsideWindow` before continuing
- [ ] budget `used` = attempts summed from `raw/` and `failures/`; the remaining expected calls are checked against the cap before the first call; every attempt (retries included) takes from the budget; hitting the cap stops with the reason
- [ ] turn 1 saved to `raw/` before turn 2 is sent; a turn that fails after retries is saved to `failures/` with the error and attempts; `raw/` holds successes only, so write-once never blocks a redo
- [ ] restart with the same date redoes only failed or missing turns (turn 2 resumes from saved turn 1)
- [ ] concurrency from config; nothing logs a key
- [ ] project checks pass

## S9 - Label, eval and competitors stages
Area: `src/stages/label/`, `src/stages/competitors/`
Goal: LABEL (code plus Claude, blind to each other), EVAL (reruns the same `labelAnswer` against the answer key) and the chain-level competitor merge.
Owns: `src/stages/label/*.ts` (including `label-answer.ts`, `eval.ts`, `prompt.ts`), `src/stages/competitors/*.ts` (prompt in `prompt.ts`)
Takes in: port `StructuredModel`; rules (`mentionsBrand`, `citesBrandDomain`, `scoreBookabilityFromUrls`, `extractUrls`); store; `AiLabelSchema`, `LabelFile`, `CompetitorsFile`, `AnswerKeyFile`, `EvalResult`.
Gives back: `labels/*.json`, `competitors.json`, `eval.json`, `labelAnswer`, `runLabelStage`, `runEvalStage`, `runCompetitorsStage`.
Depends on: S1, S2
Tests: none beyond S2.
Size: ~350 lines
Done when:
- [ ] Claude never sees the code result; disagreement sets `needsHandCheck`
- [ ] pick-is-brand decided by code on the extracted pick (SPEC decision 8)
- [ ] invalid Claude replies retried, never saved; a label that still fails is saved as `ok: false`
- [ ] labels rebuild from raw files only; labeller model id, prompt version and usage saved
- [ ] eval uses `labelAnswer` (no second copy of the labelling logic) and scores brand named, pick (after chain merge, so it runs after competitors) and bookability separately, prints them and saves `eval.json`
- [ ] merge groups every business name at chain level, saved with all spellings
- [ ] project checks pass

## S10 - Count and plan stages
Area: `src/stages/count/`, `src/stages/plan/`
Goal: COUNT (writes `metrics.json` and `report.json`) and PLAN from metrics only.
Owns: `src/stages/count/*.ts`, `src/stages/plan/*.ts` (prompt in `prompt.ts`)
Takes in: port `StructuredModel`; `computeMetrics`; store; `MetricsFile`, `PlanFile`, `EvalResult`, `RunManifest`.
Gives back: `metrics.json`, `report.json`, `plan.json`, `runCountStage`, `runPlanStage`.
Depends on: S1, S3
Tests: none beyond S3.
Size: ~250 lines
Done when:
- [ ] count reads every saved file (including `eval.json`, `hand-checks.json` and `plan.json` when present) and passes all helper usage to `computeMetrics`; pure apart from reads and writes
- [ ] planner gets `metrics.json` and answer ids only; every fix's evidence ids are checked to exist, else rejected and retried; usage saved
- [ ] project checks pass

## S11 - Wiring
Area: `scripts/`
Goal: thin CLIs that pick adapters, pass them to stages, and the preflight.
Owns: `scripts/{keywords,questions,run,label,competitors,count,plan,eval,preflight}.ts`; deletes `plans/step1-slices.md` and `plans/keyword-check.reference.ts`.
Takes in: every stage function and provider factory.
Gives back: the npm scripts working end to end.
Depends on: S7, S8, S9, S10, S4, S5, S6
Tests: preflight runs typecheck, tests and key-presence checks (names only); `--live` makes one cheap call per key only with the operator's OK.
Size: ~200 lines
Done when:
- [ ] `keywords --source saved|live`, `run --date`, `questions --approve` flags work
- [ ] every script prints counts and cost, never a key
- [ ] flow 1 runs offline (saved source; the FX call is free); `count` runs offline on fixture files; flows needing paid calls wait for the operator
- [ ] project checks pass
