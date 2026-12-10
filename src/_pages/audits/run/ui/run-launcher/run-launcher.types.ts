export interface RunLauncherProps {
  setId: string
  city: string
  /** The stopped run's date; it resumes on that date. */
  date: string
  /** Worst case, in USD. */
  estimateUsd: number
}
