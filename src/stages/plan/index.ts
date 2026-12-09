import type { RunRef, PlanFile, StructuredModel } from "../../shared/domain"

/** PLAN: drafts the ranked action plan from the counted findings only. */
export function runPlanStage(_input: {
  ref: RunRef
  planner: StructuredModel
}): Promise<PlanFile> {
  throw new Error("not implemented")
}
