# dept-takehome

AI Booking Audit prototype. See SPEC.md.

## How to run an audit

Needs Node 26. Run `npm ci`, copy `.env.example` to `.env.local` and fill in the keys. Each script asks only for the keys it uses and never prints them. Run `npm run preflight` before any paid run (`--live` also makes free calls that check each key and model id).

The local screens (`npm run local`, then `/audits`) run these scripts for you. From a terminal:

```sh
npm run locations                                         # free: the UK city list
npm run set-suggest -- --location <code> --seeds "<a>|<b>"  # a new draft question set
# confirm its groups on the set page, then:
npm run set-draft -- --set <id>                           # drafts the set's questions
# edit and approve them on the set page, then:
npm run city-add -- --set <id> --location <code>          # the city's volumes and questions
npm run audit-run -- --set <id> --city <slug>             # run, label, competitors, count, plan, eval
```

Every paid step asks first; pass `--yes` to skip the question. `audit-run` writes `progress.json` in the run folder after each stage. Start it between 10:00 and 16:00 UK time, Monday to Friday; outside that window it asks, or pass `--outside-window-ok`. `--date YYYY-MM-DD` resumes a run folder; the run stage redoes only failed or missing turns. Each stage also has its own script (`run`, `label`, `competitors`, `count`, `plan`, `eval`), taking `--city` and `--date`.

## See the report

The site is built from the saved files in `data/audits`; it needs no keys.

```sh
npm run sample                   # optional: rebuilds the committed sample report
npm run build && npm start
```

Then open http://localhost:3000 for the saved reports. A new run appears after the next build.
