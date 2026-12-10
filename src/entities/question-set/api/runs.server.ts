import "server-only"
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
import type { RunStatus } from "../model/home-block"
import { auditSlug } from "./audit-slug"

/** The run's progress file and whether its script is alive; null when there is no such run. */
export function loadRunStatus(ref: RunRef): RunStatus | null {
  const run = knownRun(ref)
  if (run === null) return null
  const progress = readJsonOr(runPaths(run).progress, ProgressFileSchema, null)
  return {
    progress,
    running:
      progress !== null &&
      progress.finishedAt === null &&
      isRunning(progress.pid),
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
