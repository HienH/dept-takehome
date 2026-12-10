import { existsSync } from "node:fs"
import {
  PipelineStageSchema,
  ProgressFileSchema,
  type PipelineStage,
  type ProgressFile,
  type RunRef,
} from "../src/shared/domain"
import { ukNow } from "../src/shared/lib/uk-time"
import { readJsonOr, writeJson } from "../src/shared/store/json-file"
import { runPaths } from "../src/shared/store/paths"

/** One function per stage; `audit-run` passes the real adapters' steps, the sample fake ones. */
export type ChainSteps = Record<PipelineStage, () => Promise<void> | void>

type StageEntry = ProgressFile["stages"][number]

/**
 * Every stage of one run in order: run, label, competitors, count, plan, and
 * eval when the run folder has an answer key. Writes `progress.json` as each
 * stage starts and ends, so the run screen can follow it. Stages done in an
 * earlier start are skipped until one has to run again; from there every
 * later stage runs.
 */
export async function runChain(
  ref: RunRef,
  setId: string,
  steps: ChainSteps,
): Promise<void> {
  // Read again here: another start may have written it since the caller checked.
  const earlier = earlierProgress(ref, setId)
  const paths = runPaths(ref)
  const progress: ProgressFile = {
    setId,
    startedAt: ukNow().iso,
    pid: process.pid,
    stages: PipelineStageSchema.options
      .filter((stage) => stage !== "eval" || existsSync(paths.answerKey))
      .map((stage) => {
        const done = earlier?.stages.find(
          (entry) => entry.stage === stage && entry.status === "done",
        )
        return (
          done ?? { stage, status: "pending", finishedAt: null, error: null }
        )
      }),
    finishedAt: null,
  }
  save(ref, progress)

  const runStage = async (entry: StageEntry): Promise<void> => {
    Object.assign(entry, { status: "running", finishedAt: null, error: null })
    save(ref, progress)
    console.log(`\n> ${entry.stage}`)
    try {
      await steps[entry.stage]()
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      Object.assign(entry, {
        status: "failed",
        finishedAt: ukNow().iso,
        error: message,
      })
      save(ref, progress)
      throw new Error(`The ${entry.stage} stage failed: ${message}`, {
        cause: error,
      })
    }
    Object.assign(entry, { status: "done", finishedAt: ukNow().iso })
    save(ref, progress)
  }

  // A stage done in an earlier start is kept only while nothing before it ran
  // again; once one runs, every later stage works from its new output.
  let ranAny = false
  for (const entry of progress.stages) {
    if (entry.status === "done" && !ranAny) {
      console.log(`\n> ${entry.stage}: done in an earlier start, skipped`)
      continue
    }
    await runStage(entry)
    ranAny = true
  }
  if (ranAny) {
    // Plan needs the counts, and the report needs the plan's cost and the
    // eval's match rates, so count runs again last.
    const count = progress.stages.find((entry) => entry.stage === "count")
    if (count) await runStage(count)
  }
  progress.finishedAt = ukNow().iso
  save(ref, progress)
  console.log(`\nDone: ${paths.report}`)
}

/** The folder's saved progress, refusing a folder that ran another set (one set per city per day). */
export function earlierProgress(
  ref: RunRef,
  setId: string,
): ProgressFile | null {
  const earlier = readJsonOr(runPaths(ref).progress, ProgressFileSchema, null)
  if (earlier !== null && earlier.setId !== setId) {
    throw new Error(
      `${ref.city} already ran set ${earlier.setId} on ${ref.date}; a city runs one question set a day.`,
    )
  }
  return earlier
}

function save(ref: RunRef, progress: ProgressFile): void {
  writeJson(runPaths(ref).progress, ProgressFileSchema, progress)
}
