import type { ReportAnswer } from "@/entities/report"
import type { NamedState } from "./answer-filter"

/** What the "named" filter matches on: the final value, or left out. */
export function namedState({ result }: ReportAnswer): NamedState {
  if (result.kind === "excluded") return "notCounted"
  return result.named ? "named" : "notNamed"
}
