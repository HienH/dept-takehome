import { existsSync } from "node:fs"
import { createClaudeStructured } from "../src/providers/claude"
import { models } from "../src/shared/config"
import { runPaths } from "../src/shared/store/paths"
import { runEvalStage } from "../src/stages/label"
import { audit, flags, keys, main, runRef, usageLine } from "./cli"

await main(async () => {
  const ref = runRef(flags({ date: { type: "string" } }).date)
  // Checked before the key, so a missing answer key is not a missing-key error.
  const { answerKey } = runPaths(ref)
  if (!existsSync(answerKey)) {
    console.log(
      `No answer key at ${answerKey}. Label answers by hand there, then run eval again.`,
    )
    return
  }
  const { ANTHROPIC_API_KEY } = keys(["ANTHROPIC_API_KEY"])

  // The stage prints the match rates.
  const result = await runEvalStage({
    audit,
    ref,
    labeller: createClaudeStructured(ANTHROPIC_API_KEY, models.labeller),
  })
  if (result) console.log(`  ${usageLine("Labeller", result.usage)}`)
})
