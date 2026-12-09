import type { FailedTurnFile, RawTurnFile, TurnUsage } from "../answers"
import type { CompetitorsFile } from "../competitors"
import type { EvalResult } from "../eval"
import type { KeywordGroupResult } from "../keywords"
import type { HandChecksFile, LabelFile } from "../labels"
import type { MetricsFile } from "../metrics"
import type { Question } from "../questions"

export interface ComputeMetricsInput {
  questions: Question[]
  labels: LabelFile[]
  raws: RawTurnFile[]
  failures: FailedTurnFile[]
  handChecks: HandChecksFile
  competitors: CompetitorsFile
  groups: KeywordGroupResult[]
  evalResult: EvalResult | null
  helperUsage: TurnUsage[]
  brand: string
  brandSpellings: string[]
}

/** Every number in SPEC "Numbers". Pure: no I/O, no clock, no AI. */
export function computeMetrics(_input: ComputeMetricsInput): MetricsFile {
  throw new Error("not implemented")
}
