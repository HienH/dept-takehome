import { run as runConfig, runWindow } from "../../shared/config"
import type { AnswerEngine, AuditNames, RunRef } from "../../shared/domain"
import { createCallBudget } from "../../shared/lib/call-budget"
import { runPool } from "../../shared/lib/pool"
import { ukNow } from "../../shared/lib/run-window"
import { listFailures, listRawTurns } from "../../shared/store/audit-store"
import { attemptsUsed, expectedCalls, pendingJobs } from "./answer-jobs"
import { loadApprovedQuestions, saveRunCopy } from "./approved-questions"
import { collectAnswer, type TurnOutcome } from "./collect-answer"
import { freezeRunInputs, loadRunSettings } from "./run-settings"

export interface RunSummary {
  /** Turns saved to `raw/` by this call. */
  saved: number
  /** Turns saved to `failures/` by this call. */
  failed: number
  /** Calls to the tested models in this run folder so far, retries included. */
  calls: number
}

/**
 * RUN and SAVE: every question x engine x run, two turns, resumable. Builds
 * its call budget from the attempts already saved in raw/ and failures/.
 */
export async function runAnswersStage(input: {
  ref: RunRef
  engines: AnswerEngine[]
  /** Saved in the run folder so the report can name what was scanned. */
  audit: AuditNames
  /** True only for the offline sample made by fake models. */
  sample: boolean
  confirmOutsideWindow: () => Promise<boolean>
}): Promise<RunSummary> {
  const { ref } = input
  const questions = loadApprovedQuestions(ref)
  const settings = loadRunSettings(input)
  const saved = listRawTurns(ref)
  const used = attemptsUsed([...saved, ...listFailures(ref)])
  const jobs = pendingJobs(
    questions.questions,
    input.engines,
    saved,
    settings.runsPerQuestion,
  )
  if (jobs.length === 0) {
    console.log(`Nothing to run: every turn in ${ref.date} is already saved.`)
    return { saved: 0, failed: 0, calls: used }
  }
  checkCap(used, expectedCalls(jobs))
  await checkWindow(input.confirmOutsideWindow)
  saveRunCopy(ref, questions)
  freezeRunInputs(ref, settings)

  const budget = createCallBudget(runConfig.callCap, used)
  const outcomes: TurnOutcome[] = []
  await runPool(jobs, runConfig.concurrency, async (job) => {
    outcomes.push(...(await collectAnswer(job, { ref, budget })))
  })
  return {
    saved: outcomes.filter((outcome) => outcome === "saved").length,
    failed: outcomes.filter((outcome) => outcome === "failed").length,
    calls: budget.used(),
  }
}

/** Refuses before the first call when the missing turns would pass the cap. */
function checkCap(used: number, remaining: number): void {
  if (used + remaining > runConfig.callCap) {
    throw new Error(
      `The missing turns need ${remaining} calls, but ${used} of the ${runConfig.callCap}-call cap are already used in this run folder.`,
    )
  }
}

/** Checked once, at start (SPEC decision 13). */
async function checkWindow(
  confirmOutsideWindow: () => Promise<boolean>,
): Promise<void> {
  const now = ukNow()
  if (now.inWindow) return
  console.warn(
    `It is ${now.iso} UK time, outside the run window (${runWindow.startHour}:00 to ${runWindow.endHour}:00 UK time, Monday to Friday).`,
  )
  if (!(await confirmOutsideWindow())) {
    throw new Error("Run cancelled: started outside the run window.")
  }
}
