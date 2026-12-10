import type { MetricsFile } from "@/shared/domain"

export type Exclusion = keyof MetricsFile["excluded"]

/**
 * Why answers are not counted in the headline numbers, worded to follow a
 * count ("1 that failed") or "an answer" ("an answer that failed").
 */
export const exclusionLabels: Record<Exclusion, string> = {
  separate: "on a lower-intent question, reported on its own",
  noSearch: "where the AI didn't search the web",
  failed: "that failed",
  notCollected: "not collected",
  labelFailed: "that could not be labelled",
  awaitingHandCheck: "waiting for a person to check",
}

/** The exclusions in the order the report lists them. */
export const exclusions = Object.keys(exclusionLabels) as Exclusion[]
