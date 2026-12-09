# dept-takehome

AI Booking Audit prototype. See SPEC.md.

## How to run step 1

Needs Node 26. Run `npm ci`, copy `.env.example` to `.env.local` and fill in the keys. Each script asks only for the keys it uses and never prints them. Run `npm run preflight` before any paid run (`--live` also makes free calls that check each key and model id).

```sh
npm run keywords -- --source saved   # or --source live for a new paid DataForSEO call
npm run questions                    # drafts questions.json
# edit data/audits/specsavers-eye-test/london/questions.json by hand
npm run questions -- --approve
npm run run                          # new run folder named by today's UK date
npm run label -- --date YYYY-MM-DD
npm run competitors -- --date YYYY-MM-DD
npm run eval -- --date YYYY-MM-DD    # needs answer-key.json in the run folder
npm run count -- --date YYYY-MM-DD
npm run plan -- --date YYYY-MM-DD
npm run count -- --date YYYY-MM-DD   # again, so report.json includes the plan's cost
```

Start `run` between 10:00 and 16:00 UK time, Monday to Friday; outside that window it asks before starting. `npm run run -- --date YYYY-MM-DD` resumes a run folder and redoes only failed or missing turns.

## See the report

The site is built from the saved files in `data/audits`; it needs no keys.

```sh
npm run sample                   # optional: rebuilds the committed sample report
npm run build && npm start
```

Then open http://localhost:3000 for the saved reports. A new run appears after the next build.
