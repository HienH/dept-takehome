import type { ProgressFile, RunRef } from "@/shared/domain"
import type { RunPhase } from "../../model/run-phase.types"

export interface RunProgressProps {
  phase: RunPhase
  progress: ProgressFile | null
  /** The run folder, once there is one. */
  runRef: RunRef | null
  /** The report file is written; the run's last stages write it. */
  hasReport: boolean
  /** The script's last output, shown while there is no progress file. */
  logTail: string | null
}
