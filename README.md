# AI Booking Audit

For one brand, one service and one city, this shows how often AI assistants recommend the brand to people ready to book, who they recommend instead and why, whether the customer could book, what the AI got wrong, how much search demand is at risk, and a ranked action plan. The demo is Specsavers, eye test, London. The tool works for any brand, service and UK city.

London result: Specsavers is left out of 38% of ready-to-book answers (named in 29 of 47, picked in 13 of 47); Vision Express is picked most.

Live report: https://dept-takehome.vercel.app (read-only). SPEC.md is the full build spec: every rule and decision, dated.

## Method

1. **Questions from real searches.** DataForSEO gives the searches people make in the city with their monthly volume. Claude groups the searches that mean the same thing, and each group becomes one question a customer would ask an AI, with the city in it. I check every group and question before anything runs.
2. **Intent decides how a question counts.** Ready to book: in the weighted score, weighted by its monthly searches (50 or more a month; below that it is counted but not weighted). Wider local demand: asked, reported on its own line. Leave out: not asked, listed with the reason. At most 10 questions come from search data.
3. **Ask the AIs.** ChatGPT and Gemini, each with web search on, answer every question 3 times. Turn 1 is the question; turn 2 is "Which one should I pick, and why?". On must-win questions, if the brand was left out, turn 3 asks "Why didn't you mention Specsavers?" (asked only after measuring, so it does not skew the numbers).
4. **Label and count.** Claude labels each answer, a model from a third company, so neither ChatGPT nor Gemini marks its own work: which businesses were named and picked, whether the brand's link lets the customer book, and what the AI said about the brand. Whether the brand was named is checked twice, by code matching its spellings and by Claude without seeing the code's answer; in London they agreed on 54 of 54 answers. Named = listed in the first answer. Picked = chosen in turn 2. Both are reported plain and weighted by search volume.
5. **Act.** The report ranks the competitors that win instead, shows the demand at risk, and gives an action plan from quick wins to long term, each fix linked to the answers behind it.

## Run an audit

Needs Node 26 and your own DataForSEO, OpenAI, Gemini and Anthropic accounts; every paid call bills them.

```sh
npm ci
cp .env.example .env.local      # fill in the keys; they are never printed or committed
npm run preflight               # checks, tests and every key (--live also tests each key, free)
npm run local                   # the local screens at http://localhost:3000
```

On the local screens there are two ways to run a city:

- **+ New question set from a city's searches**: pick the city and seed searches, then "Get search data" fetches the city's searches and Claude groups them. Set each group's intent, then "Confirm groups and write questions". Check the questions, tick Must win, then "Approve and start run". The run's progress page opens.
- **+ Add another city to compare** (the same questions in another city, once the set's first city has run): pick the city, see its volumes, then "Start run".

A finished run appears as "View report" on the home page. The hosted site never has these screens or any keys; to publish a report, commit its run folder and merge.

The same steps from a terminal (each paid step asks first; `--yes` skips the question):

```sh
npm run locations                                           # free: the UK city list
npm run set-suggest -- --location <code> --seeds "<a>|<b>"  # search data and groups
npm run set-draft -- --set <id>                             # writes the questions
npm run city-add -- --set <id> --location <code>            # another city's volumes
npm run audit-run -- --set <id> --city <slug>               # run, label, competitors, count, plan, eval
```

`audit-run` writes `progress.json` after each stage. `--date YYYY-MM-DD` resumes a run folder: finished stages are skipped and only failed or missing answers are redone.

## Cost

| Step | Cost |
|---|---|
| A new city's search data (one DataForSEO call) | $0.09 |
| Grouping the searches (Claude) | about $0.25 |
| Writing the questions (Claude) | about $0.02 |
| Another city's volumes (one DataForSEO call; free when saved) | $0.09 |
| A run: London, 9 questions | $6.98 ($5.81 ChatGPT and Gemini with web search, $1.17 Claude labelling, merging and the plan) |

A run takes about 15 minutes, most of it waiting on web searches.

## Limits

- Google search volume stands in for what people ask AI assistants. Volumes are for the whole city; "near me" cannot be split by area. Google's lowest figure, 10 a month, means too small to measure.
- Each question is asked only 3 times per AI and answers change from one ask to the next, so every number wobbles a little. A change of about 15 percentage points or more between reruns is real; less may be a wobble.
- It is a snapshot. The same question can get a different answer next week.
- "Picked" comes from a second question many customers never ask; "named" is what most of them see.
- Answers come from the engines' APIs, which approximate the consumer apps. Gemini has no location setting: the city in the question is its only clue.
- The turn 3 "why" is a hint, not proof: the AI may invent a reason.
- The real apps were not checked: the API cannot show whether the assistant offers available times or books inside the chat.
- The labeller was not scored against hand-labelled answers; the two-check agreement above is the trust measure.

## Build and test

```sh
npm run build && npm start      # the read-only report site from data/audits, no keys needed
npm test                        # unit tests of the domain rules (offline)
npm run e2e                     # Playwright and axe against the built site
npm run sample                  # rebuilds the committed fictional sample report, offline, no cost
```
