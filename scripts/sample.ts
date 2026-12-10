import { rmSync } from "node:fs"
import { createDataForSeoSaved } from "../src/providers/dataforseo"
import {
  AnswerKeyFileSchema,
  AppCheckFileSchema,
  HandChecksFileSchema,
  KeywordsFileSchema,
  type FxRateSource,
  type RunRef,
} from "../src/shared/domain"
import { ukNow } from "../src/shared/lib/run-window"
import { readJson, writeJson } from "../src/shared/store/json-file"
import { cityPaths, runPaths } from "../src/shared/store/paths"
import { runCompetitorsStage } from "../src/stages/competitors"
import { runCountStage } from "../src/stages/count"
import { runEvalStage, runLabelStage } from "../src/stages/label"
import { runKeywordsStage } from "../src/stages/keywords"
import { runPlanStage } from "../src/stages/plan"
import { approveQuestions, runQuestionsStage } from "../src/stages/questions"
import { runAnswersStage } from "../src/stages/run"
import { main } from "./cli"
import { sampleAudit as audit, sampleCityRef } from "./sample/audit"
import { createSampleEngine } from "./sample/engines"
import {
  sampleAnswerKey,
  sampleAppCheck,
  sampleHandChecks,
} from "./sample/hand-files"
import {
  sampleDrafter,
  sampleLabeller,
  sampleMerger,
  samplePlanner,
} from "./sample/models"

const savedKeywords = "data/keyword-check/london-2026-12-09.json"
/** The demo audit's saved rate, so the sample makes no FX call. */
const savedFx = "data/audits/specsavers-eye-test/london/keywords.json"

/**
 * Builds the sample audit offline: every real stage, in the real order, with
 * fake engines and models about fictional businesses. No network, no cost.
 */
await main(async () => {
  const cityDir = cityPaths(sampleCityRef).cityDir
  rmSync(cityDir, { recursive: true, force: true })
  const ref: RunRef = { ...sampleCityRef, date: ukNow().date }
  const paths = runPaths(ref)

  await runKeywordsStage({
    audit,
    // The sample set arrives with the sample rewrite; until then the next stage finds no keywords.
    ref: { ...sampleCityRef, setId: "sample" },
    source: createDataForSeoSaved(savedKeywords),
    fx: savedFxRate(),
  })
  await runQuestionsStage({ audit, ref: sampleCityRef, drafter: sampleDrafter })
  approveQuestions({ audit, ref: sampleCityRef })

  await runAnswersStage({
    ref,
    setRef: { ...sampleCityRef, setId: "sample" },
    brand: audit,
    engines: [createSampleEngine("chatgpt"), createSampleEngine("gemini")],
    audit: {
      brand: audit.brand,
      service: audit.service,
      city: audit.city.name,
    },
    sample: true,
    confirmOutsideWindow: () => Promise.resolve(true),
  })
  await runLabelStage({ audit, ref, labeller: sampleLabeller })
  writeJson(paths.handChecks, HandChecksFileSchema, sampleHandChecks)
  writeJson(paths.answerKey, AnswerKeyFileSchema, sampleAnswerKey)
  writeJson(paths.appCheck, AppCheckFileSchema, sampleAppCheck(ref.date))

  await runCompetitorsStage({ ref, merger: sampleMerger })
  await runEvalStage({ audit, ref, labeller: sampleLabeller })
  runCountStage({ ref })
  await runPlanStage({ ref, planner: samplePlanner })
  const { metrics } = runCountStage({ ref })

  const { named, picked } = metrics.headline
  console.log(
    [
      `Sample audit saved in ${paths.runDir}`,
      `  Named in ${named.plain.count} of ${named.plain.total}, picked in ${picked.plain.count} of ${picked.plain.total}`,
    ].join("\n"),
  )
})

function savedFxRate(): FxRateSource {
  const { fx } = readJson(savedFx, KeywordsFileSchema)
  return { usdToGbp: () => Promise.resolve(fx) }
}
