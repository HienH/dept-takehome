import "server-only"
import {
  ProgressFileSchema,
  RunSettingsFileSchema,
  type RunRef,
} from "@/shared/domain"
import { readJsonOr } from "@/shared/store/json-file"
import { runPaths } from "@/shared/store/paths"

/**
 * The set a run folder was run with: the one its frozen settings name, or,
 * before the run stage has frozen them, the one its progress file names.
 * Runs from before step 4 have neither, nor does a run that has only started.
 */
export function runSetId(ref: RunRef): string | null {
  const paths = runPaths(ref)
  const settings = readJsonOr(paths.runSettings, RunSettingsFileSchema, null)
  if (settings) return settings.questionSet?.id ?? null
  return readJsonOr(paths.progress, ProgressFileSchema, null)?.setId ?? null
}

/** Newest date first; same-day runs by city, so the order is stable. */
export function newestRunFirst(a: RunRef, b: RunRef): number {
  return b.date.localeCompare(a.date) || a.city.localeCompare(b.city)
}
