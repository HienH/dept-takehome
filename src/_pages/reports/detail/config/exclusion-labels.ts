import type { MetricsFile } from "@/shared/domain"

export type Exclusion = keyof MetricsFile["excluded"]

/**
 * Why answers are left out of the headline numbers, worded to follow a count:
 * "2 waiting for a hand check".
 */
export const exclusionLabels: Record<Exclusion, string> = {
  separate: "on a mixed-intent question, reported on its own line",
  noSearch: "with no web search on turn 1",
  failed: "with a turn that failed after retries",
  notCollected: "not collected",
  labelFailed: "that could not be labelled",
  awaitingHandCheck: "waiting for a hand check",
}

/** The exclusions in the order the report lists them. */
export const exclusions = Object.keys(exclusionLabels) as Exclusion[]
