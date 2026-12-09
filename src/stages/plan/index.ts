import { promptVersions } from "../../shared/config"
import {
  addUsage,
  MetricsFileSchema,
  noUsage,
  PlanFailureFileSchema,
  PlanFileSchema,
  RunSettingsFileSchema,
} from "../../shared/domain"
import type {
  Fix,
  PlanFile,
  RunRef,
  StructuredModel,
  TurnUsage,
} from "../../shared/domain"
import { withRetry } from "../../shared/lib/retry"
import { ukNow } from "../../shared/lib/run-window"
import { listRawTurns } from "../../shared/store/audit-store"
import { readJson, readJsonOr, writeJson } from "../../shared/store/json-file"
import { runPaths } from "../../shared/store/paths"
import { planPrompt, plannerSystem } from "./prompt"

/** What the planner returns; the rest of the plan file is filled in here. */
const PlanReplySchema = PlanFileSchema.pick({ fixes: true })

/**
 * PLAN: drafts the ranked action plan from the counted findings only: the
 * planner sees `metrics.json` and the answer ids, never the raw answers.
 */
export async function runPlanStage({
  ref,
  planner,
}: {
  ref: RunRef
  planner: StructuredModel
}): Promise<PlanFile> {
  const paths = runPaths(ref)
  const metrics = readJson(paths.metrics, MetricsFileSchema)
  const settings = readJson(paths.runSettings, RunSettingsFileSchema)
  const answerIds = [...new Set(listRawTurns(ref).map((raw) => raw.answerId))]

  // A reply citing an unknown answer id is rejected and retried. Every reply
  // was paid for, so the usage of rejected ones is kept too, and saved in
  // `plan-failure.json` when retries run out.
  let usage = noUsage
  let fixes: Fix[]
  try {
    fixes = await withRetry(async () => {
      const reply = await planner.generate({
        system: plannerSystem(settings.runsPerQuestion),
        prompt: planPrompt(metrics, answerIds),
        schema: PlanReplySchema,
        name: "action_plan",
      })
      usage = addUsage(usage, reply.usage)
      assertEvidenceExists(reply.value.fixes, new Set(answerIds))
      return reply.value.fixes
    })
  } catch (error) {
    saveFailure(ref, error, usage)
    throw error
  }

  const plan: PlanFile = {
    fixes,
    model: planner.modelId,
    promptVersion: promptVersions.planner,
    createdAt: ukNow().iso,
    usage,
  }
  writeJson(paths.plan, PlanFileSchema, plan)
  return plan
}

function assertEvidenceExists(fixes: Fix[], answerIds: Set<string>): void {
  const unknown = fixes
    .flatMap((fix) => fix.evidence)
    .filter((id) => !answerIds.has(id))
  if (unknown.length > 0) {
    throw new Error(`Plan cites unknown answer ids: ${unknown.join(", ")}`)
  }
}

/** Adds to any earlier failure, so the cost of every failed attempt is kept. */
function saveFailure(ref: RunRef, error: unknown, usage: TurnUsage): void {
  const path = runPaths(ref).planFailure
  const earlier = readJsonOr(path, PlanFailureFileSchema, null)
  writeJson(path, PlanFailureFileSchema, {
    error: error instanceof Error ? error.message : String(error),
    failedAt: ukNow().iso,
    usage: addUsage(earlier?.usage ?? noUsage, usage),
  })
}
