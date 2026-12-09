import { createClaudeStructured } from "../src/providers/claude"
import { models } from "../src/shared/config"
import { runPaths } from "../src/shared/store/paths"
import { runPlanStage } from "../src/stages/plan"
import { flags, keys, main, runRef, usageLine } from "./cli"

await main(async () => {
  const ref = runRef(flags({ date: { type: "string" } }).date)
  const { ANTHROPIC_API_KEY } = keys(["ANTHROPIC_API_KEY"])

  const plan = await runPlanStage({
    ref,
    planner: createClaudeStructured(ANTHROPIC_API_KEY, models.planner),
  })

  console.log(
    [
      `Saved ${runPaths(ref).plan}: ${plan.fixes.length} fixes`,
      `  ${usageLine("Planner", plan.usage)}`,
      `Run count again so report.json includes the plan's cost: npm run count -- --date ${ref.date}`,
    ].join("\n"),
  )
})
