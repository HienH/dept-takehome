import { ukNow } from "../src/shared/lib/run-window"
import { confirmPaid, flags, main, runRef, setFlag } from "./cli"
import { outsideWindowAnswer, runStep } from "./pipeline"

await main(async () => {
  const options = flags({
    set: { type: "string" },
    city: { type: "string" },
    date: { type: "string" },
    "outside-window-ok": { type: "boolean", default: false },
    yes: { type: "boolean", default: false },
  })
  const set = setFlag(options.set)
  // A new run folder takes today's UK date; `--date` resumes an earlier one.
  const ref = runRef(options.city, options.date ?? ukNow().date)
  await confirmPaid(
    options.yes,
    `Asks ChatGPT and Gemini every question of set ${set.id} in ${ref.city} (up to the call cap).`,
  )
  await runStep({
    ref,
    setId: set.id,
    confirmOutsideWindow: outsideWindowAnswer(options["outside-window-ok"]),
  })
})
