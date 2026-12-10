# AI Booking Audit prototype: spec

Take-home for a GTM Engineer role at DEPT, due Wed 16 Dec 2026. Lean, low cost, on my own keys. Judged on thinking, method and clarity of findings, not scan volume. A modest prototype with a clear rationale beats a polished one.

The offering: for one brand, one service and one city, show how often AI assistants recommend the brand to ready-to-book customers, who they recommend instead and why, whether the customer could book, what the AI got wrong, how much search demand is at risk, and a ranked action plan.

The tool is generic (any brand, service, city). The demo is fixed: Specsavers, eye test, London.

Do not add anything that is not in this spec. If something seems missing, ask first.

## Build order
1. Scripts only, no UI: keywords, questions (I edit the JSON file), run, label, count, plan, eval. London city audit only.
2. The read-only report page, reading the saved files.
3. Stop. I check the London report against the raw answers.
4. Local screens for running audits of the one brand. No brand screen and no config written by hand: the brand (name, spellings, website, booking link pattern) and the service live in the brand's settings file, set once (the brief asks for one brand). Agreed 2026-12-10:
   - Home (the site's `/`, decision 14): one block per question set, newest first. Each block: the set's name ("Questions approved 12 Dec 2026") with a "View questions" button, then the cities run with it, each with its run date and "View report" ("View progress" while running or failed), then "+ Add city". No results on this page; they stay in each report.
   - Question sets: a set is the keyword groups (searches, role, must win and its why) and one question per group written with {city}. A set is named by its approval date ("Questions approved 10 Dec 2026"); approving an edit makes a new set and the engine writes the change note ("1 reworded, 1 added since 10 Dec"). (2026-12-10, operator: no separate operator note on the screen.) A set is locked by its fingerprint; a run refuses a set that changed since approval. Each run saves the set it used, and its report says which set it used and links to the other cities run with the same set.
   - Specsavers already has its first set: the hand-made London keyword groups (imported to `data/audits/specsavers-eye-test/sets/2026-12-10.json`) and the London questions in `data/audits/specsavers-eye-test/london/questions.json` once approved. Step 4 imports them as the first question set ({city} put in place of "London"); it does not rebuild them from suggestions.
   - New set from scratch (only when there is no set to start from; from the CLI only for now, decision 14): the operator picks the first city from DataForSEO's locations; DataForSEO suggests related searches with monthly volume and CPC (one paid call, only with the operator's OK; verify the exact keyword ideas endpoint and price before building); AI groups searches that mean the same thing, suggests a role (ready to book, wider local demand, leave out), flags searches that name a business and suggests must-win candidates. Checkpoint 1: the operator confirms groups, roles and must win with its why. AI drafts one question per group. Checkpoint 2: the operator edits and approves.
   - Add city: pick the city from DataForSEO's locations; DataForSEO fetches that city's volumes for the set's searches (saved per city, reused unless refreshed); weights and roles by the 50-a-month rule follow that city's volumes; no new questions. Then run (decision 14).
   - Run screen: progress by stage, Resume for a stopped run (key check, estimated cost, resume), then a link to the report.
   - Must-win third question (moved from the backlog 2026-12-10): on must-win questions only, after the two measured turns, the run asks "Why didn't you mention {brand}?" to steer the fix closer to how to win. The brand is named only after measuring, so the result is not skewed. Costs 6 extra paid calls per must-win question; the reply is a hint, not proof, since the AI may invent a reason.
   Local only: it makes paid calls with the operator's keys. The hosted site stays read-only. Plan it with /slice-plan before building.

### Step 4 decisions (2026-12-10; Q1 by the operator, the rest by Claude with the operator's go to assume)
1. Screens live in the same Next.js app under `/audits`. Every `/audits` page and server action returns 404 unless `LOCAL_AUDITS=1`; the hosted site never sets it and has no keys. `/` is the home page (decision 14).
2. Screens never call providers. A server action starts the matching pipeline script (`npm run <script> -- <flags>`), so `scripts/` stays the only place that picks adapters. Short steps are awaited; the audit run is started detached and the screen polls its progress file.
3. Storage. Brand and service: `src/shared/config/audits/specsavers-eye-test.ts` (hand-written, set once). City settings: `data/audits/<brand>-<service>/<city>/city.json`, written when a city is added (UK cities only: country GB, language "en", timezone Europe/London, region from DataForSEO's parent location; the ChatGPT location is built from it). Question sets: `data/audits/<brand>-<service>/sets/<set-id>.json`. A city's volumes and questions for a set: `<city>/sets/<set-id>/{keywords.json, keywords.raw.json, questions.json}`, reused unless refreshed. Run folders stay `<city>/<date>/`; one run per city per UK day, and a run on a day that already ran another set is refused. The pre-step-4 `<city>/keywords.json` files stay as they are.
4. A set holds keyword groups (searches, set role, must win and its why), up to 10 search questions and up to 5 written-by-us questions (role counted, no searches), each written with {city}. Set roles map to question roles per city: ready to book is weighted or counted by that city's volume (50-a-month rule, "no data" is counted); wider local demand is separate; leave out is never asked and is listed as left out with its reason. Searches that name a business are left out automatically.
5. Fingerprint: sha256 over the groups (id, label, searches, role, must win, why) and questions (id, group, text, source). Volumes, names and notes are not in it. Approval stores the fingerprint; the run refuses a set whose file no longer matches it.
6. Set lifecycle: draft (groups to confirm), groups confirmed (questions to write), approved. Only approved sets can run. "View questions" shows a set read-only with "Edit as a new set", which copies it into a new draft at the question step (groups' roles and must win, and question texts, can change; no new searches). A new set is always from scratch (the CLI's `npm run set-suggest` for now, decision 14). The change note is written by code, diffing by group and question id ("1 reworded, 1 added since 10 Dec"). 2026-12-10 operator: must win is a tick box on each group at checkpoint 2, next to its question; the why is optional. The separate search groups list is gone from the question step, so a copy changes must win and question texts on the screen, not roles.
7. The first Specsavers set is imported once from the hand-made London keyword groups and left-out searches. There are no approved London questions yet, so the imported set starts at "groups confirmed": the AI drafts the {city} questions there, then the operator edits and approves.
8. New set from scratch: the operator picks a UK city, enters up to 20 seed searches (default: the service); DataForSEO Keywords For Keywords live (`keywords_data/google_ads/keywords_for_keywords/live`, $0.09 a call, accepts a city location; the Labs Keyword Ideas endpoint is country-only) returns suggestions with volume and CPC. The suggestions are saved raw. Claude Sonnet groups them, suggests roles, flags business names and suggests must-win picks. City locations come from DataForSEO's free Google Ads locations list for GB, saved to `data/dataforseo/locations-gb.json`.
9. Every paid action on a screen (suggestions, grouping, drafting, a city's volumes, the run) shows an estimated cost and needs a confirm click. The run estimate covers the tested models (worst case including the must-win third turn), search fees and the Claude helper calls.
10. Add city ends with the run's estimate and start, which runs preflight (keys and checks, never `--live` without the operator) first (decision 14); the run screen shows progress and resumes a stopped run. The run is one detached script that runs run, label, competitors, count, plan (and eval when an answer key exists) in order and writes `progress.json` in the run folder after each stage. Reloading the page is safe; "Resume" restarts the chain, and each stage only redoes failed or missing items. A second start while one is running is refused.
11. Must-win third question: asked on must-win questions only, as turn 3 of the same conversation, when the code check finds the brand not named in turn 1 (at most 6 extra calls per must-win question; the estimate assumes 6). Tools are re-sent as on turn 2. It counts against the 300 call cap. It is saved as a raw turn, not labelled and not counted; the actions tab shows the replies next to the must-win line as "a hint, not proof".
12. Home rows: one row per city run with the set, newest first (city, run date, "View report"). The offline sample is regenerated through a fictional sample set. A report with no set (from before step 4) is in no block. A report names its set and links to the other cities run with it.
13. App check screen: per run, for ChatGPT and Gemini: available times yes/no (level 3), books inside the assistant yes/no (level 4), recording link and date, saved to that run's `app-check.json`. An app with no entry is "not checked".
14. 2026-12-10, operator: the local screens are one Specsavers page, and it is the site's home page `/`: the step 4 question set blocks with the cities run with each underneath. Hosted, it is built once and read-only: approved sets and their cities with a report, and a "Sample report (fictional data)" link; no local controls. Locally (`LOCAL_AUDITS=1`) it adds "View questions", runs in progress or stopped ("View progress") and "+ Add city". `/audits` redirects to `/`, and the report list's question set filter is gone. "+ Add city" shows on approved sets only and reuses the set's questions: (1) pick the city; (2) its volumes: confirm the cost ($0 when saved), `city-add` fetches them and builds the city's questions, then the screen shows each search's monthly volume and the role its group gets in that city; (3) the run: the estimate and one confirm, "Start the run (at most $X)", which runs preflight and then the detached `audit-run`, then opens the run screen with progress and the report link. Questions are written and approved on the set page. "New question set" is left out of the screens for now; the CLI `npm run set-suggest` still builds one.
15. 2026-12-10, operator: two routes for a city. Route 2, "+ Start new city: data + questions" under How it works: pick the city and seed searches, then the paid DataForSEO search data and Claude grouping run at once (no separate cost step). Claude gets only the top 200 searches by volume; at most 10 groups stay asked, the smallest left out by code; confirming more than 10 is refused. Checkpoint 1 sets each group's intent (Ready to book: in the weighted score; Wider local demand: asked, its own line; Leave out: not asked); "Confirm groups and write questions" writes the questions at once. Checkpoint 2 ticks must win beside each question; "Approve and start run" approves and starts the first city's run, then opens its progress page. Route 1, "+ Add city" in a set's block, shows once that set's first city has run: city, volumes, run, same questions. Every long action shows one page-wide loader. Hosted, the home page lists only real reports: no sample report link (the sample stays at its own address).
5. README: what it does, how to run it, the method, the limits, the cost.

Stop after each step and show the result. This spec currently drives step 1. Sections marked (step 2) describe the report and are here so step 1 saves everything it needs.

## Pipeline (each stage reads only the stage before it)

1. KEYWORDS. Google search volume and CPC from DataForSEO (Google Ads search volume, live endpoint) for the service and city. The brand is not part of this query. Location is the city-level Google Ads location (London: location_code 1006886, language "en"). Volumes do not exist below city level. The keyword list for a service is a set of keyword groups in config. The saved London response (`data/keyword-check/london-2026-12-09.json`) may be reused instead of a new paid call; `src/providers/dataforseo` replays it.
2. FILTER. Flag and leave out any keyword that contains a business name. Also leave out keywords that are not ready-to-book, with the reason saved.
3. DRAFT. Sort the rest by booking intent and draft conversational questions. One question per keyword group; the group's volume is the sum of its keywords. A question names the city and never names a business. Checked in code against the flagged names and the brand spellings. Drafted by Claude Sonnet, `claude-sonnet-5-5` (not a tested model), with structured output. Model rule (2026-12-10): Sonnet for the simple jobs (drafting, labelling, grouping), Opus for the job that needs reasoning (the action plan); no OpenAI helper model.
4. REVIEW. I view and edit `questions.json` before any run, including the keywords that were flagged and left out. Default: 10 questions from search data, plus up to 5 I write myself, marked "written by us, no search volume". The run refuses to start until `questions.json` is marked approved.
5. RUN. Each question goes to ChatGPT and Gemini, 3 runs each, always 3, no early stopping. Each run is a two-turn conversation.
6. SAVE. Store the raw reply before doing anything else with it.
7. LABEL. Tag each answer (see Labelling).
8. COUNT. Pure code turns labels into numbers. No AI does arithmetic.
9. PLAN. An AI drafts the ranked action plan from the counted findings only. Every fix links to the answer ids that support it. I review it.
10. REPORT (step 2). A page that displays the saved data. No AI.

## Keyword groups and question roles

Every question has one role:
- weighted: search volume of 50 or more a month. Feeds the weighted numbers and demand at risk.
- counted: volume under 50, or written by us. Counts in the plain numbers only, never in demand at risk.
- separate: mixed intent. Reported on its own line, never added to the headline or to demand at risk.

A volume of 10 is the lowest value Google reports. Treat it as "too small to measure", flag it low confidence, never drop it. "No data" is not 0.

London set (DataForSEO, 9 Dec 2026):

| Keyword group | Keywords | London | Role |
| book eye test | book eye test (880), eye test appointment (50) | 930 | weighted |
| eye test near me | eye test near me | 2,400 | weighted |
| free eye test | free eye test | 2,400 | weighted |
| childrens eye test | childrens eye test | 390 | weighted |
| contact lens check | contact lens check | 140 | weighted |
| eye test today | eye test today (20), same day eye test (10) | 30 | counted |
| eye test sunday | eye test sunday | 10 | counted |
| emergency eye test | emergency eye test | 10 | counted |
| opticians near me | opticians near me | 8,100 | separate |

Left out, shown in the report with the reason: "nhs eye test" and "eye test cost" (price or eligibility research, not ready to book); walk in eye test, urgent optician appointment, opticians open now, late night opticians, broken glasses repair, eye test for headaches (10 each, low booking intent); eye test saturday (no data).

The weighted ready-to-book total is 6,260 searches a month. "Opticians near me" is shown as wider local demand, because it also covers glasses, lenses and repairs.

"Free eye test" is a must-win question: Specsavers does NHS-funded eye tests. Call out by name any answer that leaves the brand out of it. Note in the report that some of these searchers are only checking eligibility.

## Calling the models

ChatGPT (OpenAI Responses API), checked against the docs on 2026-12-09:
- Model `gpt-6-luna` (the ChatGPT Free/Go default since 2026-10-08). No dated snapshot exists; send this exact id and save the model name the response reports.
- Web search: `tools: [{ type: "web_search", user_location: { type: "approximate", country: "GB", city: "London", region: "London", timezone: "Europe/London" } }]`. Without user_location it defaults to the US.
- Turn 1 uses `tool_choice: "required"` so search always runs. Turn 2 uses `tool_choice: "auto"`.
- `include: ["web_search_call.action.sources"]`. Citations are `url_citation` annotations.
- Search ran = at least one `web_search_call` output item with status completed.
- Turn 2 uses `previous_response_id` and re-sends `tools`.
- Cost: tokens at model rates plus $10 per 1,000 search calls.

Gemini (Gemini Developer API, `@google/genai`), checked against the docs on 2026-12-09:
- Model `gemini-4-hydrogen` ("default general-purpose"). No pinned id exists; send this exact id and save the model version the response reports. Search grounding needs a paid-tier key.
- Web search: `tools: [{ googleSearch: {} }]`.
- No location parameter exists for Search grounding on this API. The city named in the question is the only location signal. The report states this.
- Citations: `groundingMetadata.groundingChunks[].web.{uri,title}`. The uri is a grounding redirect link; resolve it to the real URL and domain at save time.
- Search ran = `groundingMetadata.webSearchQueries` is non-empty. Search cannot be forced; a Gemini run where search did not run on turn 1 is flagged and left out of the numbers.
- Turn 2 sends the full history with tools again.
- Cost: tokens at model rates. Search queries are free up to 5,000 a month, then $14 per 1,000; the billed count is not in the response, so search cost is an estimate from webSearchQueries.

Both:
- City named in every question text.
- Two turns per run, in one conversation. Turn 1: the question, saved before turn 2 is sent. Turn 2: "Which one should I pick, and why?", saved. Save whether web search ran on each turn.
- Save the UK date and time with every answer. Runs can start at any time (the earlier 10am to 4pm weekday window was dropped on 2026-12-10).
- Save the exact model id with every answer. Never "latest".
- One adapter per provider, both returning the same shape: answer text, cited URLs and domains, whether search ran, token usage and cost, the location payload sent (Gemini: none), and the raw reply.
- Any run where search did not run on turn 1 is flagged and kept out of the numbers.
- Search calls are slow. Long timeouts, 2 to 3 at a time, run locally.

## Labelling (two independent checks)
1. Code: lowercase, strip punctuation, match a list of brand spellings ("specsavers", "spec savers") and the brand's domain in the citations.
2. AI labeller: Claude (a third company, so neither tested model marks its own work). Structured output validated with zod. An invalid reply is retried, never saved. It lists every business it sees without being told what the code found.

If the two disagree on whether the brand was named, flag the answer for me to check by hand.

Labels from turn 1:
- brand named or not named
- every business named, in order
- bookability of the brand, 0 to 2: 0 = no link or phone only, 1 = a link but not to booking (for example the homepage), 2 = a direct link to booking. "n/a" when the brand is not named.
- factual claims to verify (hours, prices, services): flagged for a human, never stated as fact

Labels from turn 2:
- which business the AI picked, or "none" when it picked no one
- the reasons it gave

Save the labeller model id and prompt version with the labels.

Competitors: never ask me for a list. After the run, take every business the labeller found, merge spellings of the same business at chain level (every Boots branch is "Boots"), dedupe, and save the list in the audit. Claude does the merge. "Who won instead" reads from that list.

## Bookability levels 3 and 4 (app check)
The API cannot show level 3 (availability shown) or level 4 (booking inside the assistant). Those are checked by hand in the real apps. No browser automation. The report reads an `app-check.json` that I fill in: app, level 3 pass or fail, level 4 pass or fail, date, link to the recording. The 0 to 2 score is labelled "what the API answer showed". Decided 2026-12-10: the app check is not done for this take-home; without `app-check.json` the report says the real apps were not checked. The Specsavers booking link pattern (`specsavers.co.uk/book`) was checked by hand the same day.

## Numbers (pure functions, unit tested)
- Two headline numbers, side by side, each with counts:
  - Named rate (reach): share of turn 1 answers that mention the brand. "Left out" means not named.
  - Pick rate (win): share of runs where the brand was the pick in turn 2. Labelled "when asked to choose". A pick of "none" counts as not the brand.
  - The gap between them is a finding, for example "named in 30 of 60, picked in 10 of 60".
- Headline numbers pool both models. A table below splits them by model.
- Both numbers plain and weighted by search volume. Next to each weighted figure, the largest question's share of the total weight.
- Counts always next to percentages.
- Baseline line: "[X] of [N] answers picked [brand]; [competitor] won [a], [competitor] won [b]".
- Per question: brand named in 3 of 3 (always), 1 or 2 of 3 (unstable), 0 of 3 (never), per model.
- Who won instead, with the reasons given and the domains cited.
- Demand at risk: volume x left-out rate, weighted questions only, plus CPC. Both labelled as estimates.
- "Opticians near me" on its own line as wider local demand.
- Agreement between the two labelling checks, and the eval score.

## Money
Convert all DataForSEO CPC values from USD to GBP. Fetch the rate once per audit from a free source (Frankfurter, ECB rates, no key). Save the rate and its date with the audit; the report shows "converted at X on date". Store the original USD values too.

## Eval and tests
- Eval: 20 answers I label by hand become a saved answer key. A script reruns the labeller against it and prints the match rate for brand named, pick and bookability, each scored on its own. That number goes in the report. Not run for the London report (operator decision, 2026-12-10): the script is ready, and the report says the labeller has not been scored.
- Tests: the counting functions, the brand matching and the business-name check on questions. No tests for pages or API calls.

## Errors (one rule, no per-case fallbacks)
Every outside call goes through one wrapper: up to 3 tries with a short wait. If it still fails, mark the item failed, save the error, carry on. A run can be restarted and only redoes failed or missing items. The report states what it has, for example "58 of 60 runs collected".

## Cost
- Save usage and cost with every call. The report shows the audit's total cost.
- Call cap: 300 per run, counting only calls to the two tested models, retries included. A run that would exceed it stops and says why. Labelling and other Claude/OpenAI helper calls are counted and reported separately.
- Expected tested-model calls: questions x 2 models x 3 runs x 2 turns = 120 for 10 questions, 180 for 15. Each must-win question adds up to 6 for the third turn (2 models x 3 runs), only when turn 1 left the brand out.

## Storage (JSON files, no database)
```
data/audits/<brand>-<service>/
  sets/
    <set-id>.json
    raw/<set-id>.ideas.json
  <city>/
    city.json
    keywords.json, questions.json   (from before step 4, kept as they are)
    sets/<set-id>/
      keywords.json, keywords.raw.json, questions.json
    <date>/
      questions.json, keywords.json, run-settings.json, progress.json
      city/   raw/  labels/  metrics.json
      competitors.json, app-check.json, plan.json, report.json
data/dataforseo/locations-gb.json
```
The brand and service are not data: `src/shared/config/audits/<brand>-<service>.ts`. Only folders named as a date under a city are runs.
Raw file names include question id, model, run number and turn, so nothing overwrites anything. Raw files are never edited. Labels and numbers can always be rebuilt from them. Validate every file with zod on read and write.

Neighbourhoods are out of scope. The layout can take a neighbourhoods folder next to `city/` later.

## App and hosting
- Next.js, TypeScript.
- Hosted: read-only. Visitors browse and filter saved reports. No API keys in the hosted environment, and no run routes there.
- Local: the scripts, and the screens under `/audits` (`npm run local`, which sets `LOCAL_AUDITS=1`). Without that flag every `/audits` page and server action is a 404.
- Keys in `.env.local`, gitignored, never logged.
- No accounts and nothing else the prototype does not need.

## The report (step 2)
The reader is a commercial person. Lead with the finding, then the proof.
1. What was scanned: brand, service, city, date, when the answers were collected (UK time), models, runs, sample size, exact location given to each model.
2. The two headline numbers, plain and weighted, with counts.
3. Baseline line.
4. Who won instead, and why.
5. Bookability: API score 0 to 2, plus the app check for 3 and 4.
6. What the AI may have got wrong, flagged for a human to check.
7. Demand at risk and CPC in pounds, labelled estimates.
8. Ranked action plan, each fix linked to its evidence.
9. Every raw answer, both turns, with its labels.
10. How to read these numbers: search volume stands in for what people ask AI; low volumes are less reliable; answers vary between runs, so gaps under about 15 points mean nothing; it is a snapshot in time; volumes are city level and "near me" cannot be split by area; the pick rate comes from a follow-up question a real customer may not ask; API answers approximate the consumer apps; Gemini had no location setting, only the city in the question.
11. What a full product would add: monthly re-scans, a second city to compare, neighbourhood checks, more models, automated app checks, the client's own data.

Saved reports stay available, so the same city on two dates can be compared later.

Look: calm and light. Background #fbfaf6, panels #f0eee6, brand green #005a3c, body text #33415c, one teal accent #0f766e, links blue #1d4ed8. Space Grotesk headings, Inter body.

## Step 2: the report page (decisions made 2026-12-09, overnight, by Claude with the operator's blanket go)

These settle what the brief leaves open for step 2. Review them in the morning; any can change.

1. Sample data until the real scan runs. The real London scan needs paid calls, so it waits for the operator's keys and OK. Step 2 ships with one sample audit made by running the real pipeline stages with fake engines and a fake labeller. The sample uses a fictional brand and fictional competitors ("Clearsight Opticians", "Northlight Eyecare", "Harbour Vision", "Meridian Optical") and the real London keyword volumes, so no real business is shown saying or doing anything it did not. Every page of a sample audit shows a fixed banner: "Sample data. These answers were generated offline by fake models about fictional businesses. Not a real scan." Fake models report model id "sample" and zero cost.The real Specsavers report replaces it after the operator runs the scan.
2. The run folder records what the report needs to name itself: `run-settings.json` gains `audit: { brand, service, city }` (display names) and `sample: boolean`, written by the run stage.
3. Pages (hosted and local, read-only, statically generated from the committed `data/audits` files at build time; no API routes, no keys):
   - `/` lists saved reports (brand, service, city, date, sample or real), filterable by brand, service and city, newest first.
   - `/reports/<audit>/<city>/<date>` is one report's audit tab, laid out as in decision 8.
   - `/reports/<audit>/<city>/<date>/actions` is its actions tab: demand at risk and the action plan, with evidence links to the questions tab.
   - `/reports/<audit>/<city>/<date>/questions` is its questions tab: "Check the evidence".
   - `/reports/<audit>/<city>/<date>/limits` is its limits tab: "Limits and next steps".
   - `/reports/<audit>/<city>/<date>/scan` is its scan details tab: "What was scanned".
4. The headline dots and every per-answer result reuse the domain's `scoreRuns`, exported for the read model; no scoring rule is copied into the frontend.
5. Frontend layout follows Feature-Sliced Design: `app/` holds one-line route re-exports; `src/_pages/reports/{list,detail}` own each route; `src/entities/report` owns the read model (`ReportData`) and its server-only loader; `src/shared/ui` holds the few primitives both pages use. Server components by default; the only client components are the filters (report list, raw answers).
6. Styling: CSS Modules plus CSS custom properties for the brief's tokens. No Tailwind, no UI kit. Fonts via `next/font` (Space Grotesk headings, Inter body).
7. Quality floor: mobile first (320px up, 16px gutters, no horizontal scroll except inside wide tables, which scroll in their own container), visible keyboard focus, semantic headings, every chart has a text equivalent, colour never the only signal, contrast AA, `prefers-reduced-motion` respected. Playwright with axe runs in CI against the built sample report (list and detail pages).
8. Report layout (the operator's call on 2026-12-10, after reading the first version as too much at once). Same content as "The report", reorganised; nothing removed. Under the title and a one-line scan summary come the headline, the contents and two parts, each with a one-line summary: "Why customers go elsewhere" (who won instead, with the baseline line; question by question; could they book) and "Limits and next steps" (label trust, how to read these numbers, what a full product would add). "What was scanned" moves to the scan details tab. The report has four tabs: Audit (the finding and the two parts above), Actions ("What it costs and what to fix": demand at risk and the action plan, its evidence linking to the answers on the questions tab), Evidence ("Check the evidence": what the AI may have got wrong, grouped by question; every answer; moved to its own tab on 2026-12-10) and Scan details. In every answer, runs of one question on one model that came out the same way (same named, same pick, or left out for the same reason) share one entry, showing the first run with the others a click away; all runs still count. Searches left out of the numbers sit behind a closed disclosure. Revised the same day to follow the deck: the audit tab runs the finding, "Check the answers" (who won instead, question by question, what the AI may have got wrong, could they book), "Why the competitor won" (what winners were praised for, as a checklist for the brand's pages, and the sites the AI relied on), "What it is worth" (demand at risk) and "Limits and next steps"; the actions tab holds the action plan; the evidence tab holds every answer. Comparing the brand's own pages against the winners' is not built (a full-product addition). Later the same day "Limits and next steps" moved from the end of the audit tab to its own Limits tab, between Evidence and Scan details. The Evidence tab was then renamed Questions (URL `/questions`), and the table of questions asked moved there from Scan details, with how much each question counts towards the two figures.

## Backlog
- Brand facts cross-check: the operator enters the brand's real hours, prices and services at setup, and the report compares them with what the AI said, flagging the ones that are wrong. Today the actions tab only points back to the facts on the audit tab for a person to check. Came up 2026-12-10 on the actions tab.
