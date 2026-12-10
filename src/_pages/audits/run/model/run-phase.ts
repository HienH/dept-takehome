import type { RunStatus } from "@/entities/question-set"
import type { RunPhase } from "./run-phase.types"

/**
 * The run's phase from its status. `starting` is true while the script this
 * screen just started is alive but has not written progress yet.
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
