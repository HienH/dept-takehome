import "server-only"
import { existsSync } from "node:fs"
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
import type { CityRun, RunStatus } from "../model/home-block"
import { newestRunFirst, runSetId } from "./run-set.server"
import { auditSlug } from "./audit-slug"

/** The run's progress file and whether its script is alive; null when there is no such run. */
export function loadRunStatus(ref: RunRef): RunStatus | null {
  const run = knownRun(ref)
  return run === null ? null : runStatus(run)
}

function runStatus(run: RunRef): RunStatus {
  const progress = readJsonOr(runPaths(run).progress, ProgressFileSchema, null)
  return {
    progress,
    running:
      progress !== null &&
      progress.finishedAt === null &&
      isRunning(progress.pid),
  }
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
): CityRun {
  const runs = listRunRefs(auditSlug)
    .filter((ref) => ref.city === city)
    .sort(newestRunFirst)
    .map((ref) => ({ ref, setId: runSetId(ref) }))
  const own = runs.find((run) => run.setId === setId)
  const todays = runs.find((run) => run.ref.date === today)
  const current =
    own?.ref.date !== today && todays?.setId === null ? todays : own
  return {
    run: current
      ? {
          ref: current.ref,
          status: runStatus(current.ref),
          hasReport: existsSync(runPaths(current.ref).report),
        }
      : null,
    otherSetToday:
      todays !== undefined && todays.setId !== null && todays.setId !== setId,
  }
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
