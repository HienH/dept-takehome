import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import {
  approvedSetRef,
  PipelineStageSchema,
  ProgressFileSchema,
  type PipelineStage,
  type ProgressFile,
  type QuestionSetFile,
  type RunRef,
} from "../src/shared/domain"
import { ukNow } from "../src/shared/lib/uk-time"
import { isRunning } from "../src/shared/local/process"
import { readJsonOr, writeJson } from "../src/shared/store/json-file"
import { citySetPaths, runPaths } from "../src/shared/store/paths"
import { confirmPaid, flags, keys, main, runRef, setFlag } from "./cli"
import {
  competitorsStep,
  countStep,
  evalStep,
  labelStep,
  planStep,
  runStep,
} from "./pipeline"

type StageEntry = ProgressFile["stages"][number]

/**
 * One audit run, every stage in order in this process: run, label,
 * competitors, count, plan, and eval when the run folder has an answer key.
 * Writes `progress.json` as each stage starts and ends, so the run screen can
 * follow it. Starting again with `--date` resumes: stages already done are
 * skipped until one has to run again, and from there every later stage runs.
 */
await main(async () => {
  const options = flags({
    set: { type: "string" },
    city: { type: "string" },
    date: { type: "string" },
    yes: { type: "boolean", default: false },
  })
  const set = setFlag(options.set)
  const ref = runRef(options.city, options.date ?? ukNow().date)
  // Every key the chain needs, before anything starts.
  keys(["OPENAI_API_KEY", "GEMINI_API_KEY", "ANTHROPIC_API_KEY"])
  refuseUnready(ref, set)
  earlierProgress(ref, set.id)
  await confirmPaid(
    options.yes,
    `Runs set ${set.id} in ${ref.city} (${ref.date}): paid ChatGPT, Gemini and Claude calls.`,
  )

  claimRunFolder(ref)
  try {
    await runChain(ref, set.id)
  } finally {
    rmSync(runPaths(ref).runLock)
  }
})

async function runChain(ref: RunRef, setId: string): Promise<void> {
  // Read again now the folder is claimed: another start may have written it.
  const earlier = earlierProgress(ref, setId)
  const paths = runPaths(ref)
  const steps: Record<PipelineStage, () => Promise<void> | void> = {
    run: () => runStep({ ref, setId }),
    label: () => labelStep(ref),
    competitors: () => competitorsStep(ref),
    count: () => countStep(ref),
    plan: () => planStep(ref),
    eval: () => evalStep(ref),
  }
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

/** Refused before a run folder is made: the set must be approved and the city added to it. */
function refuseUnready(ref: RunRef, set: QuestionSetFile): void {
  approvedSetRef(set)
  if (!existsSync(citySetPaths({ ...ref, setId: set.id }).questions)) {
    throw new Error(
      `${ref.city} is not added to set ${set.id} yet. Run npm run city-add first.`,
    )
  }
}

/** The folder's saved progress, refusing a folder that ran another set (one set per city per day). */
function earlierProgress(ref: RunRef, setId: string): ProgressFile | null {
  const earlier = readJsonOr(runPaths(ref).progress, ProgressFileSchema, null)
  if (earlier !== null && earlier.setId !== setId) {
    throw new Error(
      `${ref.city} already ran set ${earlier.setId} on ${ref.date}; a city runs one question set a day.`,
    )
  }
  return earlier
}

/**
 * Creates the run folder's lock with this process id, failing if it exists,
 * so two starts can never both run. A lock left by a process that died is
 * replaced.
 */
function claimRunFolder(ref: RunRef): void {
  const { runDir, runLock } = runPaths(ref)
  mkdirSync(runDir, { recursive: true })
  if (existsSync(runLock)) {
    const holder = Number(readFileSync(runLock, "utf8"))
    if (Number.isInteger(holder) && holder > 0 && isRunning(holder)) {
      throw new Error(
        `This run is already running (process ${holder}); wait for it to finish.`,
      )
    }
    rmSync(runLock)
  }
  try {
    // "wx" fails with EEXIST when another start claimed it first.
    writeFileSync(runLock, String(process.pid), { flag: "wx" })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") {
      throw new Error("Another start claimed this run just now.", {
        cause: error,
      })
    }
    throw error
  }
}

function save(ref: RunRef, progress: ProgressFile): void {
  writeJson(runPaths(ref).progress, ProgressFileSchema, progress)
}
