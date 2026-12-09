import { createClaudeStructured } from "../src/providers/claude"
import { models } from "../src/shared/config"
import { addUsage, noUsage } from "../src/shared/domain"
import { runLabelStage } from "../src/stages/label"
import { audit, flags, keys, main, runRef, usageLine } from "./cli"

await main(async () => {
  const ref = runRef(flags({ date: { type: "string" } }).date)
  const { ANTHROPIC_API_KEY } = keys(["ANTHROPIC_API_KEY"])

  const labels = await runLabelStage({
    audit,
    ref,
    labeller: createClaudeStructured(ANTHROPIC_API_KEY, models.labeller),
  })

  const failed = labels.filter((label) => !label.result.ok).length
  const handChecks = labels.filter(
    (label) => label.result.ok && label.result.turn1.needsHandCheck,
  ).length
  const usage = labels.map((label) => label.usage).reduce(addUsage, noUsage)
  console.log(
    [
      `Labelled ${labels.length} answers: ${failed} failed, ${handChecks} need a hand check`,
      `  ${usageLine("Labeller", usage)}`,
    ].join("\n"),
  )
})
