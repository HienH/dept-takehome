import { join } from "node:path"
import { run as runConfig } from "../../shared/config"
import {
  answerId,
  failureFileName,
  FailedTurnFileSchema,
  rawFileName,
  RawTurnFileSchema,
  type EngineTurn,
  type RawTurnFile,
  type RunRef,
  type TurnNumber,
} from "../../shared/domain"
import type { CallBudget } from "../../shared/lib/call-budget"
import { RetriesExhausted, withRetry } from "../../shared/lib/retry"
import { ukNow } from "../../shared/lib/run-window"
import { writeOnce } from "../../shared/store/json-file"
import { runPaths } from "../../shared/store/paths"
import type { AnswerJob } from "./answer-jobs"

export type TurnOutcome = "saved" | "failed"

interface Context {
  ref: RunRef
  budget: CallBudget
}

/**
 * Collects the missing turns of one answer. Turn 1 is saved before turn 2 is
 * sent; turn 2 continues from the saved turn 1, so a restart resumes it. When
 * turn 1 fails, turn 2 is not attempted.
 */
export async function collectAnswer(
  job: AnswerJob,
  context: Context,
): Promise<TurnOutcome[]> {
  const outcomes: TurnOutcome[] = []
  let turn1 = job.savedTurn1
  if (!turn1) {
    const question = job.question.text
    turn1 = await collectTurn(job, 1, question, context, () =>
      job.engine.firstTurn(question),
    )
    outcomes.push(turn1 ? "saved" : "failed")
  }
  if (turn1) {
    const previous = turn1.reply
    const followUp = runConfig.followUpText
    const turn2 = await collectTurn(job, 2, followUp, context, () =>
      job.engine.followUp(previous, followUp),
    )
    outcomes.push(turn2 ? "saved" : "failed")
  }
  return outcomes
}

/**
 * One turn through the retry wrapper; every attempt takes from the call budget.
 * Saves the reply to `raw/`, or the error to `failures/` and returns null.
 * A cap hit is rethrown to stop the run, after saving any attempts it made.
 */
async function collectTurn(
  job: AnswerJob,
  turn: TurnNumber,
  prompt: string,
  context: Context,
  call: () => Promise<EngineTurn>,
): Promise<RawTurnFile | null> {
  let attempts = 0
  try {
    const reply = await withRetry(call, {
      onAttempt: () => {
        context.budget.take()
        attempts++
      },
    })
    return saveReply(context.ref, job, turn, prompt, attempts, reply)
  } catch (error) {
    if (attempts > 0) saveFailure(context.ref, job, turn, attempts, error)
    if (error instanceof RetriesExhausted) return null
    throw error
  }
}

function saveReply(
  ref: RunRef,
  job: AnswerJob,
  turn: TurnNumber,
  prompt: string,
  attempts: number,
  reply: EngineTurn,
): RawTurnFile {
  const file: RawTurnFile = {
    answerId: answerId(job.question.id, job.engine.id, job.run),
    questionId: job.question.id,
    engine: job.engine.id,
    run: job.run,
    turn,
    ukDateTime: ukNow().iso,
    prompt,
    attempts,
    reply,
  }
  const name = rawFileName(job.question.id, job.engine.id, job.run, turn)
  writeOnce(join(runPaths(ref).rawDir, name), RawTurnFileSchema, file)
  return file
}

function saveFailure(
  ref: RunRef,
  job: AnswerJob,
  turn: TurnNumber,
  attempts: number,
  error: unknown,
): void {
  const ukDateTime = ukNow().iso
  const name = failureFileName(
    job.question.id,
    job.engine.id,
    job.run,
    turn,
    ukDateTime,
  )
  writeOnce(join(runPaths(ref).failuresDir, name), FailedTurnFileSchema, {
    answerId: answerId(job.question.id, job.engine.id, job.run),
    turn,
    ukDateTime,
    attempts,
    error: error instanceof Error ? error.message : String(error),
  })
}
