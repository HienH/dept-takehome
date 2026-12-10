import type {
  City,
  ProgressFile,
  QuestionSetFile,
  RunRef,
} from "@/shared/domain"
import type { SetHeading } from "./set-heading"

/** How far a run's chain of stages has got, and whether its script is still alive. */
export interface RunStatus {
  progress: ProgressFile | null
  running: boolean
}

/** One run folder of a city, as the home page and the run screen show it. */
export interface CityRun {
  ref: RunRef
  status: RunStatus
  /** The report file is written; the run's last stages write it. */
  hasReport: boolean
}

/** One question set on the home page, with every city run with it. */
export interface HomeBlock {
  set: QuestionSetFile
  /** The approved name, or the draft name while the set is in the works: unique, so links and labels use it. */
  name: string
  heading: SetHeading
  /** Newest first. */
  rows: { city: City; run: CityRun }[]
}
