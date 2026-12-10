import Link from "next/link"
import { routes } from "@/shared/config/routes"
import type { ProgressFile } from "@/shared/domain"
import { formatTime } from "@/shared/lib/format-date"
import { ButtonLink } from "@/shared/ui/button"
import { FormActions } from "@/shared/ui/form-actions"
import { stageNames } from "../../config/stage-names"
import type { RunPhase } from "../../model/run-phase.types"
import styles from "./run-progress.module.css"
import type { RunProgressProps } from "./run-progress.types"

const statusWords = {
  pending: "Waiting",
  running: "Running",
  done: "Done",
  failed: "Failed",
}

/** The run's stages and where each is, then the report once all are done. */
export function RunProgress({
  phase,
  progress,
  runRef,
  hasReport,
  logTail,
}: RunProgressProps) {
  return (
    <div className={styles.progress}>
      <p role="status" className={styles.summary}>
        {summary(phase, progress, hasReport)}
      </p>
      {progress && (
        <ol className={styles.stages}>
          {progress.stages.map((stage) => (
            <li key={stage.stage} className={styles[stage.status]}>
              <span className={styles.marker} aria-hidden="true" />
              <span className={styles.name}>{stageNames[stage.stage]}</span>
              <span className={styles.state}>
                {statusWords[stage.status]}
                {stage.finishedAt && ` at ${formatTime(stage.finishedAt)}`}
              </span>
              {stage.error && <p className={styles.error}>{stage.error}</p>}
            </li>
          ))}
        </ol>
      )}
      {!progress && logTail && (
        <div className={styles.log}>
          <h3 id="run-output">Run output, last lines</h3>
          <pre role="region" tabIndex={0} aria-labelledby="run-output">
            {logTail}
          </pre>
        </div>
      )}
      {phase === "finished" && hasReport && runRef && (
        <FormActions>
          <ButtonLink href={routes.report(runRef)} variant="primary">
            View the report
          </ButtonLink>
          <Link href={routes.appCheck(runRef)}>Record the app check</Link>
        </FormActions>
      )}
    </div>
  )
}

/** One line on where the run is; read out as it changes. */
function summary(
  phase: RunPhase,
  progress: ProgressFile | null,
  hasReport: boolean,
): string {
  const stages = progress?.stages ?? []
  const failed = stages.find((stage) => stage.status === "failed")
  const current =
    stages.find((stage) => stage.status === "running") ??
    stages.find((stage) => stage.status === "pending")
  switch (phase) {
    case "not-started":
      return "Not started yet."
    case "starting":
      return "Starting the run..."
    case "running":
      return current
        ? `Running: ${stageNames[current.stage]}, stage ${stages.indexOf(current) + 1} of ${stages.length}.`
        : "Running."
    case "finished": {
      const at = progress?.finishedAt
        ? `Finished at ${formatTime(progress.finishedAt)}.`
        : "Finished."
      return hasReport
        ? `${at} The report is ready.`
        : `${at} No report was written; the run output in run.log says why.`
    }
    case "stopped":
      if (failed) {
        return `Stopped: ${stageNames[failed.stage]} failed. Resume redoes only what failed or is missing.`
      }
      return progress
        ? "Stopped before it finished. Resume carries on where it stopped."
        : "The run stopped before it wrote any progress. Its output is below."
  }
}
