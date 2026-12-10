# dept-takehome

AI Booking Audit prototype. See SPEC.md.

## How to run an audit

Needs Node 26. Run `npm ci`, copy `.env.example` to `.env.local` and fill in the keys. Each script asks only for the keys it uses and never prints them. Run `npm run preflight` before any paid run (`--live` also makes free calls that check each key and model id).

The local screens (`npm run local`, then the home page) run most of these for you: approve the questions on the set page, then "+ Add city" fetches the city's volumes, shows the role each search gets there, and starts the run after the key check. A new question set is built from the terminal only. From a terminal:

```sh
npm run locations                                         # free: the UK city list
npm run set-suggest -- --location <code> --seeds "<a>|<b>"  # a new draft question set
# confirm its groups on the set page, then:
npm run set-draft -- --set <id>                           # drafts the set's questions
# edit and approve them on the set page, then:
npm run city-add -- --set <id> --location <code>          # the city's volumes and questions
npm run audit-run -- --set <id> --city <slug>             # run, label, competitors, count, plan, eval
```

Every paid step asks first; pass `--yes` to skip the question. `audit-run` writes `progress.json` in the run folder after each stage. `--date YYYY-MM-DD` resumes a run folder: stages already done are skipped, the run stage redoes only failed or missing turns, and label only missing, failed or outdated labels. Each stage also has its own script (`run`, `label`, `competitors`, `count`, `plan`, `eval`), taking `--city` and `--date`.

## See the report

The site is built from the saved files in `data/audits`; it needs no keys.

```sh
npm run sample                   # optional: rebuilds the committed sample (a fictional brand, offline, no cost)
npm run build && npm start
```

Then open http://localhost:3000: the Specsavers eye test page, with each question set and the cities run with it, and a link to the sample report. A new run appears after the next build.

The sample goes through every step a real audit does, with fake sources and models: a new question set (suggestions, groups, drafted questions, approval), London added from the saved volume check, then run, label, competitors, count, plan and eval.
