import { existsSync } from "node:fs"
import { runPaths } from "../src/shared/store/paths"
import { confirmPaid, flags, main, runRef } from "./cli"
import { evalStep } from "./pipeline"

await main(async () => {
  const options = flags({
    city: { type: "string" },
    date: { type: "string" },
    yes: { type: "boolean", default: false },
  })
  const ref = runRef(options.city, options.date)
  // Checked before the paid gate and the key, so a missing answer key is said plainly.
  const { answerKey } = runPaths(ref)
  if (!existsSync(answerKey)) {
    console.log(
      `No answer key at ${answerKey}. Label answers by hand there, then run eval again.`,
    )
    return
  }
  await confirmPaid(
    options.yes,
    `Labels the answer key's answers again with Claude to score the labeller.`,
  )
  await evalStep(ref)
})
