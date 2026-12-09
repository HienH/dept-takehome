import { createClaudeStructured } from "../src/providers/claude"
import { models } from "../src/shared/config"
import { runEvalStage } from "../src/stages/label"
import { audit, flags, keys, main, runRef, usageLine } from "./cli"

await main(async () => {
  const ref = runRef(flags({ date: { type: "string" } }).date)
  const { ANTHROPIC_API_KEY } = keys(["ANTHROPIC_API_KEY"])

  // The stage prints the match rates, or how to add the missing answer key.
  const result = await runEvalStage({
    audit,
    ref,
    labeller: createClaudeStructured(ANTHROPIC_API_KEY, models.labeller),
  })
  if (result) console.log(`  ${usageLine("Labeller", result.usage)}`)
})
