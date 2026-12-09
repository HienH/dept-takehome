import type { AuditRef, PlanFile, StructuredModel } from "../../shared/domain"

/** PLAN: drafts the ranked action plan from the counted findings only. */
export function runPlanStage(_input: {
  ref: AuditRef
  planner: StructuredModel
}): Promise<PlanFile> {
  throw new Error("not implemented")
}
