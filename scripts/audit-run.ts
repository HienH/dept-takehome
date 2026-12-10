import { existsSync } from "node:fs"
import {
  approvedSetRef,
  PipelineStageSchema,
  ProgressFileSchema,
  type PipelineStage,
  type ProgressFile,
  type QuestionSetFile,
  type RunRef,
} from "../src/shared/domain"
import { ukNow } from "../src/shared/lib/run-window"
import { isRunning } from "../src/shared/local/process"
import { readJsonOr, writeJson } from "../src/shared/store/json-file"
import { citySetPaths, runPaths } from "../src/shared/store/paths"
import {
  confirmPaid,
  flags,
  isInteractive,
  keys,
  main,
  runRef,
  setFlag,
} from "./cli"
import {
  competitorsStep,
  countStep,
  evalStep,
  labelStep,
  outsideWindowAnswer,
  planStep,
  runStep,
} from "./pipeline"

/**
 * One audit run, every stage in order in this process: run, label,
 * competitors, count, plan, and eval when the run folder has an answer key.
 * Writes `progress.json` as each stage starts and ends, so the run screen can
 * follow it. Starting again with `--date` resumes; the run stage redoes only
 * failed or missing turns. The run screen starts it detached after its own
 * cost confirm; at a terminal it asks first.
 */
await main(async () => {
  const options = flags({
    set: { type: "string" },
    city: { type: "string" },
    date: { type: "string" },
    "outside-window-ok": { type: "boolean", default: false },
  })
  const set = setFlag(options.set)
  const ref = runRef(options.city, options.date ?? ukNow().date)
  // Every key the chain needs, before anything starts.
  keys(["OPENAI_API_KEY", "GEMINI_API_KEY", "ANTHROPIC_API_KEY"])
  refuseUnready(ref, set)
  refuseOtherRun(ref, set.id)
  if (isInteractive()) {
    await confirmPaid(
      false,
      `Runs set ${set.id} in ${ref.city} (${ref.date}): paid ChatGPT, Gemini and Claude calls.`,
    )
  }

  const paths = runPaths(ref)
  const steps: Record<PipelineStage, () => Promise<void> | void> = {
    run: () =>
      runStep({
        ref,
        setId: set.id,
        confirmOutsideWindow: outsideWindowAnswer(options["outside-window-ok"]),
      }),
    label: () => labelStep(ref),
    competitors: () => competitorsStep(ref),
    count: () => countStep(ref),
    plan: () => planStep(ref),
    eval: () => evalStep(ref),
  }
  const stages = PipelineStageSchema.options.filter(
    (stage) => stage !== "eval" || existsSync(paths.answerKey),
  )
  const progress: ProgressFile = {
    setId: set.id,
    startedAt: ukNow().iso,
    pid: process.pid,
    stages: stages.map((stage) => ({
      stage,
      status: "pending",
      finishedAt: null,
      error: null,
    })),
    finishedAt: null,
  }

  const runStage = async (entry: StageEntry): Promise<void> => {
    entry.status = "running"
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
  for (const entry of progress.stages) await runStage(entry)
  // Plan needs the counts, and the report needs the plan's cost and the
  // eval's match rates, so count runs again last.
  const count = progress.stages.find((entry) => entry.stage === "count")
  if (count) await runStage(count)
  progress.finishedAt = ukNow().iso
  save(ref, progress)
  console.log(`\nDone: ${paths.report}`)
})

/** Refused before a run folder is made: the set must be approved and the city added to it. */
function refuseUnready(ref: RunRef, set: QuestionSetFile): void {
  approvedSetRef(set)
  if (!existsSync(citySetPaths({ ...ref, setId: set.id }).questions)) {
    throw new Error(
      `${ref.city} is not added to set ${set.id} yet. Run npm run city-add first.`,
    )
  }
}

/**
 * Refuses while another start of this run folder is still running, and a
 * folder whose progress belongs to another set (one set per city per day).
 */
function refuseOtherRun(ref: RunRef, setId: string): void {
  const { progress } = runPaths(ref)
  const earlier = readJsonOr(progress, ProgressFileSchema, null)
  if (earlier === null) return
  if (earlier.setId !== setId) {
    throw new Error(
      `${ref.city} already ran set ${earlier.setId} on ${ref.date}; a city runs one question set a day.`,
    )
  }
  if (earlier.finishedAt === null && isRunning(earlier.pid)) {
    throw new Error(
      `This run is already running (process ${earlier.pid}); wait for it to finish.`,
    )
  }
}

type StageEntry = ProgressFile["stages"][number]

function save(ref: RunRef, progress: ProgressFile): void {
  writeJson(runPaths(ref).progress, ProgressFileSchema, progress)
}
