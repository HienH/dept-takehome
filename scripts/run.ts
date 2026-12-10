import { createGeminiEngine } from "../src/providers/gemini"
import { createChatGptEngine } from "../src/providers/openai"
import { run as runConfig } from "../src/shared/config"
import { ukNow } from "../src/shared/lib/run-window"
import { listRawTurns } from "../src/shared/store/audit-store"
import { runPaths } from "../src/shared/store/paths"
import { runAnswersStage } from "../src/stages/run"
import {
  audit,
  brand,
  cityRef,
  confirm,
  firstSet,
  flags,
  keys,
  main,
  runRef,
  usd,
} from "./cli"

await main(async () => {
  // A new run folder takes today's UK date; `--date` resumes an earlier one.
  const { date = ukNow().date } = flags({ date: { type: "string" } })
  const ref = runRef(date)
  const env = keys(["OPENAI_API_KEY", "GEMINI_API_KEY"])

  const summary = await runAnswersStage({
    ref,
    setRef: { ...cityRef, setId: firstSet.id },
    brand,
    engines: [
      createChatGptEngine(env.OPENAI_API_KEY, audit.city),
      createGeminiEngine(env.GEMINI_API_KEY),
    ],
    audit: {
      brand: audit.brand,
      service: audit.service,
      city: audit.city.name,
    },
    sample: false,
    confirmOutsideWindow: () => confirm("Start the run anyway?"),
  })

  const saved = listRawTurns(ref)
  const costUsd = saved.reduce((sum, raw) => sum + raw.reply.usage.costUsd, 0)
  const estimated = saved.some((raw) => raw.reply.usage.searchCostEstimated)
  console.log(
    [
      `Run folder ${runPaths(ref).runDir}`,
      `  This call: ${summary.saved} turns saved, ${summary.failed} failed`,
      `  Folder: ${saved.length} turns saved, ${summary.calls} of ${runConfig.callCap} calls used`,
      `  Tested-model cost so far: ${usd(costUsd, estimated)}`,
      ...(summary.failed > 0
        ? [`Rerun with --date ${ref.date} to redo the failed turns.`]
        : []),
    ].join("\n"),
  )
})
