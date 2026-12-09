import { createClaudeStructured } from "../src/providers/claude"
import { models } from "../src/shared/config"
import { runCompetitorsStage } from "../src/stages/competitors"
import { flags, keys, main, runRef, usageLine } from "./cli"

await main(async () => {
  const ref = runRef(flags({ date: { type: "string" } }).date)
  const { ANTHROPIC_API_KEY } = keys(["ANTHROPIC_API_KEY"])

  const competitors = await runCompetitorsStage({
    ref,
    merger: createClaudeStructured(ANTHROPIC_API_KEY, models.merger),
  })

  const spellings = competitors.chains.flatMap((chain) => chain.spellings)
  console.log(
    [
      `Merged ${spellings.length} business names into ${competitors.chains.length} chains`,
      `  ${usageLine("Merge", competitors.usage)}`,
    ].join("\n"),
  )
})
