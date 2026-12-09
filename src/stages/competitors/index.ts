import type {
  RunRef,
  CompetitorsFile,
  StructuredModel,
} from "../../shared/domain"

/** Merges every business the labeller found at chain level. */
export function runCompetitorsStage(_input: {
  ref: RunRef
  merger: StructuredModel
}): Promise<CompetitorsFile> {
  throw new Error("not implemented")
}
