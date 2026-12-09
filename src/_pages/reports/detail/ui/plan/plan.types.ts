import type { PlanFile } from "@/shared/domain"

export interface PlanProps {
  /** Null until the plan stage has run. */
  plan: PlanFile | null
}
