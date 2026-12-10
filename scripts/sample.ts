import { rmSync } from "node:fs"
import { createDataForSeoSaved } from "../src/providers/dataforseo"
import { questionLimits } from "../src/shared/config"
import {
  AnswerKeyFileSchema,
  AppCheckFileSchema,
  approveSet,
  auditForCity,
  confirmGroups,
  HandChecksFileSchema,
  KeywordsFileSchema,
  slugify,
  type CitySetRef,
  type FxRateSource,
  type RunRef,
} from "../src/shared/domain"
import { ukNow } from "../src/shared/lib/uk-time"
import { readJson, writeJson } from "../src/shared/store/json-file"
import { auditDir, runPaths } from "../src/shared/store/paths"
import { ensureCity, writeSet } from "../src/shared/store/sets"
import { runCompetitorsStage } from "../src/stages/competitors"
import { runCountStage } from "../src/stages/count"
import { runKeywordsStage } from "../src/stages/keywords"
import { runEvalStage, runLabelStage } from "../src/stages/label"
import { runPlanStage } from "../src/stages/plan"
import { buildCityQuestions } from "../src/stages/questions"
import { runAnswersStage } from "../src/stages/run"
import { runDraftSetStage, runSuggestStage } from "../src/stages/sets"
import { main } from "./cli"
import { runChain } from "./run-chain"
import {
  sampleAuditSlug as auditSlug,
  sampleBrand as brand,
  sampleCity as city,
} from "./sample/brand"
import { createSampleEngine } from "./sample/engines"
import {
  sampleAnswerKey,
  sampleAppCheck,
  sampleHandChecks,
} from "./sample/hand-files"
import { sampleLabeller, sampleMerger, samplePlanner } from "./sample/models"
import {
  sampleDrafter,
  sampleGrouper,
  sampleIdeas,
  savedLondonCheck,
} from "./sample/set"

/** The demo audit's saved rate, so the sample makes no FX call. */
const savedFx = "data/audits/specsavers-eye-test/london/keywords.json"

/**
 * Builds the sample audit offline, the way the local screens build a real
 * one: a new question set (suggestions, groups, drafted questions, approval),
 * London added to it, then every stage of the run in order, with fake sources,
 * engines and models about fictional businesses. No network, no cost.
 */
await main(async () => {
  rmSync(auditDir(auditSlug), { recursive: true, force: true })
  const now = ukNow()

  const suggested = await runSuggestStage({
    brand,
    city,
    seeds: [brand.service],
    ideas: sampleIdeas,
    grouper: sampleGrouper,
    auditSlug,
    now: now.iso,
    reuse: null,
  })
  // Checkpoint 1: the operator keeps the groups as suggested.
  writeSet(
    auditSlug,
    confirmGroups(suggested, suggested.groups, questionLimits.maxFromSearch),
  )
  const drafted = await runDraftSetStage({
    brand,
    auditSlug,
    setId: suggested.id,
    drafter: sampleDrafter,
  })
  // Checkpoint 2: the operator approves the drafted questions as they are.
  const set = approveSet({
    set: drafted,
    previous: null,
    brand,
    limits: questionLimits,
    now: now.iso,
    operatorNote: null,
  })
  writeSet(auditSlug, set)

  ensureCity(auditSlug, city)
  const setRef: CitySetRef = {
    auditSlug,
    city: slugify(city.name),
    setId: set.id,
  }
  const audit = auditForCity(brand, city, set)
  await runKeywordsStage({
    audit,
    ref: setRef,
    source: createDataForSeoSaved(savedLondonCheck),
    fx: savedFxRate(),
  })
  buildCityQuestions({ city, set, ref: setRef })

  // The files an operator fills in by hand; the answer key adds the eval stage.
  const ref: RunRef = { auditSlug, city: setRef.city, date: now.date }
  const paths = runPaths(ref)
  writeJson(paths.handChecks, HandChecksFileSchema, sampleHandChecks)
  writeJson(paths.answerKey, AnswerKeyFileSchema, sampleAnswerKey)
  writeJson(paths.appCheck, AppCheckFileSchema, sampleAppCheck(ref.date))

  await runChain(ref, set.id, {
    run: async () => {
      await runAnswersStage({
        ref,
        setRef,
        brand,
        engines: [
          createSampleEngine("chatgpt", city),
          createSampleEngine("gemini", city),
        ],
        cityName: city.name,
        sample: true,
      })
    },
    label: async () => {
      await runLabelStage({ audit, ref, labeller: sampleLabeller })
    },
    competitors: async () => {
      await runCompetitorsStage({ ref, merger: sampleMerger })
    },
    count: () => {
      runCountStage({ ref })
    },
    plan: async () => {
      await runPlanStage({ ref, planner: samplePlanner })
    },
    eval: async () => {
      await runEvalStage({ audit, ref, labeller: sampleLabeller })
    },
  })

  const { named, picked } = runCountStage({ ref }).metrics.headline
  console.log(
    [
      `Sample audit saved in ${paths.runDir}, run with ${set.approval?.name}`,
      `  Named in ${named.plain.count} of ${named.plain.total}, picked in ${picked.plain.count} of ${picked.plain.total}`,
    ].join("\n"),
  )
})

function savedFxRate(): FxRateSource {
  const { fx } = readJson(savedFx, KeywordsFileSchema)
  return { usdToGbp: () => Promise.resolve(fx) }
}
