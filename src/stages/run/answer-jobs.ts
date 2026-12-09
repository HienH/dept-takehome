import { run as runConfig } from "../../shared/config"
import {
  rawFileName,
  type AnswerEngine,
  type Question,
  type RawTurnFile,
} from "../../shared/domain"

/** One answer still to collect: one run of one question on one engine. */
export interface AnswerJob {
  question: Question
  engine: AnswerEngine
  run: number
  /** The saved turn 1, when only turn 2 is missing. */
  savedTurn1: RawTurnFile | null
}

/**
 * Every answer with a missing turn, run by run so both engines and all
 * questions move forward together. Answers with both turns saved are skipped.
 */
export function pendingJobs(
  questions: Question[],
  engines: AnswerEngine[],
  saved: RawTurnFile[],
): AnswerJob[] {
  const byName = new Map(
    saved.map((file) => [
      rawFileName(file.questionId, file.engine, file.run, file.turn),
      file,
    ]),
  )
  const jobs: AnswerJob[] = []
  for (let run = 1; run <= runConfig.runsPerQuestion; run++) {
    for (const question of questions) {
      for (const engine of engines) {
        if (byName.has(rawFileName(question.id, engine.id, run, 2))) continue
        const savedTurn1 =
          byName.get(rawFileName(question.id, engine.id, run, 1)) ?? null
        jobs.push({ question, engine, run, savedTurn1 })
      }
    }
  }
  return jobs
}

/** Calls the jobs need if every turn succeeds first time. */
export function expectedCalls(jobs: AnswerJob[]): number {
  return jobs.reduce((sum, job) => sum + (job.savedTurn1 ? 1 : 2), 0)
}

/** Attempts already spent in this run folder, successes and failures alike. */
export function attemptsUsed(saved: { attempts: number }[]): number {
  return saved.reduce((sum, file) => sum + file.attempts, 0)
}
