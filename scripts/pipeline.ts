import { createClaudeStructured } from "../src/providers/claude"
import { createGeminiEngine } from "../src/providers/gemini"
import { createChatGptEngine } from "../src/providers/openai"
import { models, run as runConfig } from "../src/shared/config"
import {
  addUsage,
  auditForCity,
  noUsage,
  RunSettingsFileSchema,
  type AuditConfig,
  type Rate,
  type RunRef,
} from "../src/shared/domain"
import { listRawTurns } from "../src/shared/store/audit-store"
import { readJson } from "../src/shared/store/json-file"
import { runPaths } from "../src/shared/store/paths"
import { readCity, readSet } from "../src/shared/store/sets"
import { runCompetitorsStage } from "../src/stages/competitors"
import { runCountStage } from "../src/stages/count"
import { runEvalStage, runLabelStage } from "../src/stages/label"
import { runPlanStage } from "../src/stages/plan"
import { runAnswersStage } from "../src/stages/run"
import { brand, confirm, isInteractive, keys, usageLine, usd } from "./cli"

/*
 * One function per stage of an audit run: picks the adapters, runs the stage
 * and prints what it did. Each stage's own script and `audit-run` call these.
 */

/**
 * The answer to "start outside the run window?": yes with
 * `--outside-window-ok`, else asked at the terminal, else a refusal.
 */
export function outsideWindowAnswer(ok: boolean): () => Promise<boolean> {
  return async () => {
    if (ok) return true
    if (isInteractive()) return confirm("Start the run anyway?")
    throw new Error(
      "Outside the UK run window. Pass --outside-window-ok to start anyway.",
    )
  }
}

export async function runStep(input: {
  ref: RunRef
  setId: string
  confirmOutsideWindow: () => Promise<boolean>
}): Promise<void> {
  const { ref, setId, confirmOutsideWindow } = input
  const env = keys(["OPENAI_API_KEY", "GEMINI_API_KEY"])
  const city = readCity(ref)

  const summary = await runAnswersStage({
    ref,
    setRef: { ...ref, setId },
    brand,
    engines: [
      createChatGptEngine(env.OPENAI_API_KEY, city),
      createGeminiEngine(env.GEMINI_API_KEY),
    ],
    cityName: city.name,
    sample: false,
    confirmOutsideWindow,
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
        ? ["Run again with the same --date to redo the failed turns."]
        : []),
    ].join("\n"),
  )
}

export async function labelStep(ref: RunRef): Promise<void> {
  const { ANTHROPIC_API_KEY } = keys(["ANTHROPIC_API_KEY"])
  const labels = await runLabelStage({
    audit: auditForRun(ref),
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
}

export async function competitorsStep(ref: RunRef): Promise<void> {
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
}

export function countStep(ref: RunRef): void {
  const { metrics, manifest } = runCountStage({ ref })

  const { collected, costs } = manifest
  const { named, picked } = metrics.headline
  const paths = runPaths(ref)
  console.log(
    [
      `Saved ${paths.metrics} and ${paths.report}`,
      `  ${collected.collectedRuns} of ${collected.expectedRuns} runs collected`,
      `  Brand named: ${rate(named.plain)}, weighted ${percent(named.weighted.share)}`,
      `  Brand picked: ${rate(picked.plain)}, weighted ${percent(picked.weighted.share)}`,
      `  Cost: ${usd(costs.totalUsd)} total (keywords ${usd(costs.keywordsUsd)}, tested models ${usd(costs.testedUsd)}, helpers ${usd(costs.helperUsd)})`,
    ].join("\n"),
  )
}

export async function planStep(ref: RunRef): Promise<void> {
  const { ANTHROPIC_API_KEY } = keys(["ANTHROPIC_API_KEY"])
  const plan = await runPlanStage({
    ref,
    planner: createClaudeStructured(ANTHROPIC_API_KEY, models.planner),
  })
  console.log(
    [
      `Saved ${runPaths(ref).plan}: ${plan.fixes.length} fixes`,
      `  ${usageLine("Planner", plan.usage)}`,
    ].join("\n"),
  )
}

/** Prints the match rates; the stage says so when there is no answer key yet. */
export async function evalStep(ref: RunRef): Promise<void> {
  const { ANTHROPIC_API_KEY } = keys(["ANTHROPIC_API_KEY"])
  const result = await runEvalStage({
    audit: auditForRun(ref),
    ref,
    labeller: createClaudeStructured(ANTHROPIC_API_KEY, models.labeller),
  })
  if (result) console.log(`  ${usageLine("Labeller", result.usage)}`)
}

/** The brand, city and set a run folder started with, as the labeller needs them. */
function auditForRun(ref: RunRef): AuditConfig {
  const paths = runPaths(ref)
  const { questionSet } = readJson(paths.runSettings, RunSettingsFileSchema)
  if (!questionSet) {
    throw new Error(
      `${paths.runSettings} names no question set; it is from before question sets.`,
    )
  }
  return auditForCity(
    brand,
    readCity(ref),
    readSet(ref.auditSlug, questionSet.id),
  )
}

function rate({ count, total, share }: Rate): string {
  return `${count} of ${total} (${percent(share)})`
}

function percent(share: number | null): string {
  return share === null ? "n/a" : `${Math.round(share * 100)}%`
}
