# AI Booking Audit prototype: spec

Take-home for a GTM Engineer role at DEPT, due Wed 16 Dec 2026. Lean, low cost, on my own keys. Judged on thinking, method and clarity of findings, not scan volume. A modest prototype with a clear rationale beats a polished one.

The offering: for one brand, one service and one city, show how often AI assistants recommend the brand to ready-to-book customers, who they recommend instead and why, whether the customer could book, what the AI got wrong, how much search demand is at risk, and a ranked action plan.

The tool is generic (any brand, service, city). The demo is fixed: Specsavers, eye test, London.

Do not add anything that is not in this spec. If something seems missing, ask first.

## Build order
1. Scripts only, no UI: keywords, questions (I edit the JSON file), run, label, count, plan, eval. London city audit only.
2. The read-only report page, reading the saved files.
3. Stop. I check the London report against the raw answers.
4. Local screens for entering brand, service and city, editing questions and starting a run, plus the app check display.
5. README: what it does, how to run it, the method, the limits, the cost.

Stop after each step and show the result. This spec currently drives step 1. Sections marked (step 2) describe the report and are here so step 1 saves everything it needs.

## Pipeline (each stage reads only the stage before it)

1. KEYWORDS. Google search volume and CPC from DataForSEO (Google Ads search volume, live endpoint) for the service and city. The brand is not part of this query. Location is the city-level Google Ads location (London: location_code 1006886, language "en"). Volumes do not exist below city level. The keyword list for a service is a set of keyword groups in config. The saved London response (`data/keyword-check/london-2026-12-09.json`) may be reused instead of a new paid call; `src/providers/dataforseo` replays it.
2. FILTER. Flag and leave out any keyword that contains a business name. Also leave out keywords that are not ready-to-book, with the reason saved.
3. DRAFT. Sort the rest by booking intent and draft conversational questions. One question per keyword group; the group's volume is the sum of its keywords. A question names the city and never names a business. Checked in code against the flagged names and the brand spellings. Drafted by a stronger OpenAI model, `gpt-6.2-astra` (not the tested model), with structured output.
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
- Run window: 10am to 4pm UK time, Monday to Friday. Save the UK date and time with every answer. A run started outside the window warns and asks before continuing.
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
The API cannot show level 3 (availability shown) or level 4 (booking inside the assistant). Those are checked by hand in the real apps. No browser automation. The report reads an `app-check.json` that I fill in: app, level 3 pass or fail, level 4 pass or fail, date, link to the recording. The 0 to 2 score is labelled "what the API answer showed".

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
- Eval: 20 answers I label by hand become a saved answer key. A script reruns the labeller against it and prints the match rate for brand named, pick and bookability, each scored on its own. That number goes in the report.
- Tests: the counting functions, the brand matching and the business-name check on questions. No tests for pages or API calls.

## Errors (one rule, no per-case fallbacks)
Every outside call goes through one wrapper: up to 3 tries with a short wait. If it still fails, mark the item failed, save the error, carry on. A run can be restarted and only redoes failed or missing items. The report states what it has, for example "58 of 60 runs collected".

## Cost
- Save usage and cost with every call. The report shows the audit's total cost.
- Call cap: 300 per run, counting only calls to the two tested models, retries included. A run that would exceed it stops and says why. Labelling and other Claude/OpenAI helper calls are counted and reported separately.
- Expected tested-model calls: questions x 2 models x 3 runs x 2 turns = 120 for 10 questions, 180 for 15.

## Storage (JSON files, no database)
```
data/audits/<brand>-<service>/<city>/
  keywords.json, questions.json
  <date>/
    city/   raw/  labels/  metrics.json
    competitors.json, app-check.json, plan.json, report.json
```
Raw file names include question id, model, run number and turn, so nothing overwrites anything. Raw files are never edited. Labels and numbers can always be rebuilt from them. Validate every file with zod on read and write.

Neighbourhoods are out of scope. The layout can take a neighbourhoods folder next to `city/` later.

## App and hosting
- Next.js, TypeScript.
- Hosted: read-only. Visitors browse and filter saved reports. No API keys in the hosted environment, and no run routes there.
- Local: the scripts, and later the screens.
- Keys in `.env.local`, gitignored, never logged.
- No accounts and nothing else the prototype does not need.

## The report (step 2)
The reader is a commercial person. Lead with the finding, then the proof.
1. What was scanned: brand, service, city, date, run window in UK time, models, runs, sample size, exact location given to each model.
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

Look: calm and light. Background #fbfaf6, panels #f0eee6, navy #14213d, body text #33415c, one teal accent #0f766e. Space Grotesk headings, Inter body.

## Step 2: the report page (decisions made 2026-12-09, overnight, by Claude with the operator's blanket go)

These settle what the brief leaves open for step 2. Review them in the morning; any can change.

1. Sample data until the real scan runs. The real London scan needs paid calls inside the run window, so it cannot run overnight. Step 2 ships with one sample audit made by running the real pipeline stages with fake engines and a fake labeller. The sample uses a fictional brand and fictional competitors ("Clearsight Opticians", "Northlight Eyecare", "Harbour Vision", "Meridian Optical") and the real London keyword volumes, so no real business is shown saying or doing anything it did not. Every page of a sample audit shows a fixed banner: "Sample data. These answers were generated offline by fake models about fictional businesses. Not a real scan." Fake models report model id "sample" and zero cost.The real Specsavers report replaces it after the operator runs the scan.
2. The run folder records what the report needs to name itself: `run-settings.json` gains `audit: { brand, service, city }` (display names) and `sample: boolean`, written by the run stage.
3. Pages (hosted and local, read-only, statically generated from the committed `data/audits` files at build time; no API routes, no keys):
   - `/` lists saved reports (brand, service, city, date, sample or real), filterable by brand, service and city, newest first.
   - `/reports/<audit>/<city>/<date>` is one report, sections in the order of "The report" above.
4. The headline dots and every per-answer result reuse the domain's `scoreRuns`, exported for the read model; no scoring rule is copied into the frontend.
5. Frontend layout follows Feature-Sliced Design: `app/` holds one-line route re-exports; `src/_pages/reports/{list,detail}` own each route; `src/entities/report` owns the read model (`ReportData`) and its server-only loader; `src/shared/ui` holds the few primitives both pages use. Server components by default; the only client components are the filters (report list, raw answers).
6. Styling: CSS Modules plus CSS custom properties for the brief's tokens. No Tailwind, no UI kit. Fonts via `next/font` (Space Grotesk headings, Inter body).
7. Quality floor: mobile first (320px up, 16px gutters, no horizontal scroll except inside wide tables, which scroll in their own container), visible keyboard focus, semantic headings, every chart has a text equivalent, colour never the only signal, contrast AA, `prefers-reduced-motion` respected. Playwright with axe runs in CI against the built sample report (list and detail pages).

### Report design

Reader: a commercial colleague. Lead with the finding, then the proof.

Tokens (from the brief, to match the deck): background #fbfaf6, panel #f0eee6, navy #14213d, body text #33415c, teal accent #0f766e. Derived only where needed: a hairline (#14213d at 12% alpha), muted text (#33415c at 78%; 72% gives 4.45:1 on the cream background and fails AA), a light teal for marks on the navy panel (#7fd1c1, as the deck uses on navy; at least 3:1 against navy). Space Grotesk for headings and figures, Inter for body. One type scale (16px base, 1.25 ratio). Sentence-case headings; no all-caps eyebrows, no middle-dot meta strings, no arrow glyphs on links.

The one memorable element: the headline is a navy panel (as on deck slide 3) stating the finding in words (for example "Clearsight is left out of 31 of 48 ready-to-book answers in London"), and under it two rows of dots, one dot per answer. Row one fills light teal where the brand was named; row two fills light teal where it was picked when asked to choose; an empty dot is an outline, so fill, not colour alone, carries the meaning. The gap between the rows is the story, visible without reading a number. Counts and percentages sit next to each row; the dots are `aria-hidden`, and the sentence carries the meaning for screen readers. Excluded answers show as hollow dots with a legend line ("2 answers left out: no web search").

Everything else stays quiet: panels on the cream background, left-aligned text, tables for per-question and who-won data, plain links from each action-plan fix to the raw answers it cites (anchors on the same page). No entrance animations. The raw answers section is a filterable list (question, engine, named or not) with both turns, citations and labels.

## Decisions from the spec check (2026-12-09)
1. "10 questions from search data" is a cap. London has 9 groups (8 plus "opticians near me" as separate).
2. Headline rates count turn 1 answers (named) and runs (picked) from weighted and counted questions. They leave out: separate questions, runs flagged for no search on turn 1, failed runs, and answers waiting for a hand check. Each exclusion is counted and shown.
3. Weighted rate = sum(question volume x question rate) / sum(question volume), weighted questions only, each question's rate pooled over its valid runs from both models.
4. When code and Claude disagree on "brand named", the answer is left out of the numbers until I check it by hand. Hand checks live in `<date>/hand-checks.json` (answer id, brand named yes or no), so rebuilding labels never loses them.
5. "Named" means the brand is in the answer text. A brand link in the citations is saved and shown but does not count as named.
6. A run with no search on turn 1 is never redone. It stays flagged.
7. The run folder `<date>` is the UK date when the run started. A restart passes that date (`--date`) and resumes the same folder. The 300-call cap is per run folder.
8. Whether the turn 2 pick is the brand is decided by code, with the same spelling matcher as "named", on the pick the labeller extracted.
9. Bookability is scored by code from the URLs in the answer (citations and links in the text): 2 = matches the brand's booking URL pattern in config, 1 = the brand's domain but not a booking page, 0 = no brand link (phone only included), "n/a" when the brand is not named.
10. FILTER: a keyword is flagged when it contains a brand spelling or a business name from the config list. Ready-to-book intent comes from the config keyword groups; left-out keywords and reasons are in config.
11. A Gemini redirect link that will not resolve keeps its raw uri, takes its domain from the chunk title, and is marked unresolved. The answer is not failed.
12. The action plan is drafted by Claude (`claude-opus-5-5`). The labeller and the competitor merge use `claude-sonnet-5-5`. In the eval, picks are compared after the chain merge, and "n/a" bookability matches only "n/a".
13. The run window is checked once, at start.
14. Approving `questions.json` saves a hash of the questions. The run refuses to start if the questions changed after approval, and copies the approved questions into the run folder.
15. `raw/` holds successful replies only (write-once). A turn that fails after retries is saved in `<date>/failures/` with the error and attempts. The run folder also holds `hand-checks.json`, `answer-key.json` and `eval.json`. Every helper call's usage and cost is saved in the file it produced.
16. Order after the run: label, competitors, eval, count, plan, then count again so the report includes the plan's cost.

## Code standards
Clean, intentional code. Feature-sliced, domain-driven layering with imports flowing downward only. Not overcomplicated: no abstraction without a reason. Tests only where this spec asks for them.

Ports and adapters: the domain defines what the pipeline needs from the outside world as ports (interfaces). Providers implement them. Stages depend only on ports; the scripts choose the adapter. Swapping a provider means writing one new adapter, with no change to stages.
- `KeywordVolumeSource`: search volume and CPC for keywords in a location. Adapters: DataForSEO live, and DataForSEO saved response (replays a file such as `data/keyword-check/london-2026-12-09.json`, no paid call).
- `AnswerEngine`: one two-turn conversation with web search. Adapters: ChatGPT, Gemini.
- `StructuredModel`: a prompt in, a zod-validated object out. Adapters: Claude (labeller, merge, plan), OpenAI (question drafting).
- `FxRateSource`: USD to GBP with date. Adapter: Frankfurter.
