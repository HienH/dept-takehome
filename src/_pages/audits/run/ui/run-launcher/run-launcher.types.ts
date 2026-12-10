export interface RunLauncherProps {
  setId: string
  city: string
  /** The stopped run's date when this resumes it; null for a new run today. */
  resumeDate: string | null
  /** Worst case, in USD. */
  estimateUsd: number
}
