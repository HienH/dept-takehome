import "server-only"
import {
  AppCheckFileSchema,
  ProgressFileSchema,
  type AppCheckFile,
  type RunRef,
} from "@/shared/domain"
import { isRunning } from "@/shared/local"
import { readJsonOr } from "@/shared/store/json-file"
import { runPaths } from "@/shared/store/paths"
import type { RunStatus } from "../model/home-block"

/** The run's progress file, and whether the script that writes it is alive. */
export function loadRunStatus(ref: RunRef): RunStatus {
  const progress = readJsonOr(runPaths(ref).progress, ProgressFileSchema, null)
  return {
    progress,
    running:
      progress !== null &&
      progress.finishedAt === null &&
      isRunning(progress.pid),
  }
}

/** The run's hand check of the apps, or null when none is saved. */
export function loadAppCheck(ref: RunRef): AppCheckFile | null {
  return readJsonOr(runPaths(ref).appCheck, AppCheckFileSchema, null)
}
