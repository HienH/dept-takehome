import { promptVersions } from "../../shared/config"
import { MetricsFileSchema, PlanFileSchema } from "../../shared/domain"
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
import { readJson, writeJson } from "../../shared/store/json-file"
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
  const answerIds = [...new Set(listRawTurns(ref).map((raw) => raw.answerId))]

  // A reply citing an unknown answer id is rejected and retried. Every reply
  // was paid for, so the usage of rejected ones is kept too.
  const usages: TurnUsage[] = []
  const fixes = await withRetry(async () => {
    const reply = await planner.generate({
      system: plannerSystem,
      prompt: planPrompt(metrics, answerIds),
      schema: PlanReplySchema,
      name: "action_plan",
    })
    usages.push(reply.usage)
    assertEvidenceExists(reply.value.fixes, new Set(answerIds))
    return reply.value.fixes
  })

  const plan: PlanFile = {
    fixes,
    model: planner.modelId,
    promptVersion: promptVersions.planner,
    createdAt: ukNow().iso,
    usage: sumUsage(usages),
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

function sumUsage(usages: TurnUsage[]): TurnUsage {
  return usages.reduce((total, usage) => ({
    inputTokens: total.inputTokens + usage.inputTokens,
    outputTokens: total.outputTokens + usage.outputTokens,
    reasoningTokens: total.reasoningTokens + usage.reasoningTokens,
    searchCalls: total.searchCalls + usage.searchCalls,
    costUsd: total.costUsd + usage.costUsd,
    searchCostEstimated: total.searchCostEstimated || usage.searchCostEstimated,
  }))
}
