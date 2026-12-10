import type { PipelineStage, ProgressFile } from "@/shared/domain"
import type { CityRun, RunStatus } from "./city-run"
import type { RunPhase } from "./run-phase.types"

/**
 * The run's phase from its status. `starting` is true while the script the
 * run screen just started is alive but has not written progress yet.
 */
export function runPhase(
  status: RunStatus | null,
  starting: boolean,
): RunPhase {
  if (status === null) return "not-started"
  if (status.running) return "running"
  const { progress } = status
  if (progress === null) return starting ? "starting" : "stopped"
  const allDone = progress.stages.every((stage) => stage.status === "done")
  return progress.finishedAt !== null && allDone ? "finished" : "stopped"
}

/**
 * Done once its report is written and nothing is left to do; a run from
 * before progress files has a report and no progress.
 */
export function isRunDone(run: CityRun): boolean {
  if (!run.hasReport) return false
  const phase = runPhase(run.status, false)
  return phase === "finished" || run.status.progress === null
}

/** The stage running now, or next when none is: its place counted from 1. */
export function currentStage(
  progress: ProgressFile,
): { stage: PipelineStage; number: number; total: number } | null {
  const { stages } = progress
  const current =
    stages.find((stage) => stage.status === "running") ??
    stages.find((stage) => stage.status === "pending")
  if (!current) return null
  return {
    stage: current.stage,
    number: stages.indexOf(current) + 1,
    total: stages.length,
  }
}
