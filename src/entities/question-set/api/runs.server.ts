import "server-only"
import { existsSync, readFileSync } from "node:fs"
import {
  AppCheckFileSchema,
  ProgressFileSchema,
  RunRefSchema,
  slugify,
  type AppCheckFile,
  type RunRef,
} from "@/shared/domain"
import { isRunning } from "@/shared/local"
import { readJsonOr } from "@/shared/store/json-file"
import { runPaths } from "@/shared/store/paths"
import { listRunRefs } from "@/shared/store/runs"
import type { CityRun } from "../model/city-run"
import { newestRunFirst, runSetId } from "./run-set.server"
import { auditSlug } from "./audit-slug"

/**
 * The run folder's progress, whether its script is alive, and whether it has
 * a report. Before its first progress write, a live script is known by the
 * run lock it holds.
 */
export function cityRun(ref: RunRef): CityRun {
  const paths = runPaths(ref)
  const progress = readJsonOr(paths.progress, ProgressFileSchema, null)
  return {
    ref,
    status: {
      progress,
      running:
        progress === null
          ? lockHolderRunning(paths.runLock)
          : progress.finishedAt === null && isRunning(progress.pid),
    },
    hasReport: existsSync(runPaths(ref).report),
  }
}

/**
 * True when the city already ran a set on this UK day (one run per city per
 * day). A folder whose script stopped before it named its set does not count,
 * so the city can start again.
 */
export function hasRunOn(city: string, date: string): boolean {
  return listRunRefs(auditSlug).some(
    (ref) => ref.city === city && ref.date === date && runSetId(ref) !== null,
  )
}

/**
 * The run the run screen shows for one set in one city: its newest run, or a
 * folder started today that has not yet written which set it runs (the run
 * script crashed early, or is just starting).
 */
export function loadCityRun(
  setId: string,
  city: string,
  today: string,
): CityRun | null {
  const runs = listRunRefs(auditSlug)
    .filter((ref) => ref.city === city)
    .sort(newestRunFirst)
    .map((ref) => ({ ref, setId: runSetId(ref) }))
  const own = runs.find((run) => run.setId === setId)
  const todays = runs.find((run) => run.ref.date === today)
  const current =
    own?.ref.date !== today && todays?.setId === null ? todays : own
  return current ? cityRun(current.ref) : null
}

/** The run's hand check of the apps (empty when none is saved); null when there is no such run. */
export function loadAppCheck(ref: RunRef): AppCheckFile | null {
  const run = knownRun(ref)
  if (run === null) return null
  return readJsonOr(runPaths(run).appCheck, AppCheckFileSchema, [])
}

/**
 * The ref when it names a run folder of the audit, else null. Refs come from
 * page params, so this keeps a path such as ".." out of `runPaths`.
 */
function knownRun(ref: RunRef): RunRef | null {
  const parsed = RunRefSchema.safeParse(ref)
  if (!parsed.success || slugify(parsed.data.city) !== parsed.data.city) {
    return null
  }
  const run = parsed.data
  const known = listRunRefs(auditSlug).some(
    (other) =>
      other.auditSlug === run.auditSlug &&
      other.city === run.city &&
      other.date === run.date,
  )
  return known ? run : null
}

function lockHolderRunning(runLock: string): boolean {
  if (!existsSync(runLock)) return false
  const holder = Number(readFileSync(runLock, "utf8"))
  return Number.isInteger(holder) && holder > 0 && isRunning(holder)
}
