import type {
  AppCheckFile,
  AuditNames,
  CompetitorsFile,
  EngineTurn,
  FailedTurnFile,
  KeywordsFile,
  LabelFile,
  MetricsFile,
  PlanFile,
  QuestionsFile,
  RawTurnFile,
  RunManifest,
  RunRef,
  RunResult,
} from "@/shared/domain"

/** One saved report on the list page. */
export interface ReportSummary {
  ref: RunRef
  audit: AuditNames
  sample: boolean
}

/** One saved turn, without the raw reply. */
export type ReportTurn = Pick<RawTurnFile, "prompt" | "ukDateTime"> &
  Pick<
    EngineTurn,
    "text" | "citations" | "searchRan" | "modelId" | "modelReported"
  >

/**
 * One answer: one run of one question on one engine, both turns. `result`
 * comes from the domain's scoreRuns, so it carries the question, the engine,
 * the final "named" after hand checks and the pick, or why the run is left out.
 */
export interface ReportAnswer {
  result: RunResult
  run: number
  /** Null when the turn was not collected. */
  turn1: ReportTurn | null
  turn2: ReportTurn | null
  /** Every failed attempt saved for this answer, oldest first. */
  failures: FailedTurnFile[]
  /** Null when the answer has no label file. */
  label: LabelFile | null
  /** The hand check's "brand named", or null when there is none. */
  handCheck: boolean | null
}

/** Everything the report page shows, read from one run folder. */
export interface ReportData {
  ref: RunRef
  audit: AuditNames
  sample: boolean
  /** report.json: run window, engines and locations sent, fx, collected, costs. */
  manifest: RunManifest
  /** metrics.json: every number in SPEC "Numbers". */
  metrics: MetricsFile
  competitors: CompetitorsFile
  /** Null until the plan stage has run. */
  plan: PlanFile | null
  /** Null until the app check is filled in by hand. */
  appCheck: AppCheckFile | null
  /** The run's copy of the approved questions, with the flagged keywords. */
  questions: QuestionsFile
  /** The run's copy of the keywords: groups, left-out keywords, fx rate. */
  keywords: KeywordsFile
  /** Every expected answer, in question, engine and run order. */
  answers: ReportAnswer[]
}
