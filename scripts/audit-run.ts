import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import {
  approvedSetRef,
  type QuestionSetFile,
  type RunRef,
} from "../src/shared/domain"
import { ukNow } from "../src/shared/lib/uk-time"
import { isRunning } from "../src/shared/local/process"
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
import { earlierProgress, runChain } from "./run-chain"

/**
 * One audit run, every stage in order in this process (see `runChain`), with
 * the real adapters. Starting again with `--date` resumes the run folder.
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
    await runChain(ref, set.id, {
      run: () => runStep({ ref, setId: set.id }),
      label: () => labelStep(ref),
      competitors: () => competitorsStep(ref),
      count: () => countStep(ref),
      plan: () => planStep(ref),
      eval: () => evalStep(ref),
    })
  } finally {
    rmSync(runPaths(ref).runLock)
  }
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
