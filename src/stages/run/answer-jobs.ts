import {
  rawFileName,
  turnThreeNeeded,
  type AnswerEngine,
  type BrandSettings,
  type Question,
  type RawTurnFile,
  type TurnNumber,
} from "../../shared/domain"

/** One answer still to collect: one run of one question on one engine. */
export interface AnswerJob {
  question: Question
  engine: AnswerEngine
  run: number
  /** The saved turn 1, when a later turn is missing. */
  savedTurn1: RawTurnFile | null
  /** The saved turn 2, when only the must-win turn 3 is missing. */
  savedTurn2: RawTurnFile | null
}

/**
 * Every answer with a missing turn, run by run so both engines and all
 * questions move forward together. An answer is complete with both measured
 * turns saved, plus turn 3 when it needs one (`needsTurnThree`).
 */
export function pendingJobs(
  questions: Question[],
  engines: AnswerEngine[],
  saved: RawTurnFile[],
  runsPerQuestion: number,
  brand: BrandSettings,
): AnswerJob[] {
  const byName = new Map(
    saved.map((file) => [
      rawFileName(file.questionId, file.engine, file.run, file.turn),
      file,
    ]),
  )
  const jobs: AnswerJob[] = []
  for (let run = 1; run <= runsPerQuestion; run++) {
    for (const question of questions) {
      for (const engine of engines) {
        const savedTurn = (turn: TurnNumber) =>
          byName.get(rawFileName(question.id, engine.id, run, turn)) ?? null
        const savedTurn1 = savedTurn(1)
        const savedTurn2 = savedTurn(2)
        const complete =
          savedTurn1 !== null &&
          savedTurn2 !== null &&
          (savedTurn(3) !== null ||
            !needsTurnThree(question, savedTurn1, brand))
        if (!complete) {
          jobs.push({ question, engine, run, savedTurn1, savedTurn2 })
        }
      }
    }
  }
  return jobs
}

/** True when the answer gets the must-win turn 3, judged on its turn 1. */
export function needsTurnThree(
  question: Question,
  turn1: RawTurnFile,
  brand: BrandSettings,
): boolean {
  const { text, citations } = turn1.reply
  return turnThreeNeeded(
    question,
    { text, citedDomains: citations.map((citation) => citation.domain) },
    brand,
  )
}

/**
 * Calls the jobs need if every turn succeeds first time. A must-win question
 * whose turn 1 is not saved yet counts its turn 3, so the cap check holds in
 * the worst case.
 */
export function expectedCalls(jobs: AnswerJob[], brand: BrandSettings): number {
  return jobs.reduce((sum, job) => sum + callsFor(job, brand), 0)
}

function callsFor(job: AnswerJob, brand: BrandSettings): number {
  const { question, savedTurn1, savedTurn2 } = job
  if (!savedTurn1) return question.mustWin ? 3 : 2
  const turnTwo = savedTurn2 ? 0 : 1
  return turnTwo + (needsTurnThree(question, savedTurn1, brand) ? 1 : 0)
}

/** Attempts already spent in this run folder, successes and failures alike. */
export function attemptsUsed(saved: { attempts: number }[]): number {
  return saved.reduce((sum, file) => sum + file.attempts, 0)
}
