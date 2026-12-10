import type {
  City,
  ProgressFile,
  QuestionSetFile,
  RunRef,
} from "@/shared/domain"

/** One question set on the home screen, with every city run with it. */
export interface HomeBlock {
  set: QuestionSetFile
  /** The approved name, or the draft name while the set is in the works. */
  name: string
  /** Newest first. */
  rows: { city: City; ref: RunRef; hasReport: boolean }[]
}

/** How far a run's chain of stages has got, and whether its script is still alive. */
export interface RunStatus {
  progress: ProgressFile | null
  running: boolean
}
