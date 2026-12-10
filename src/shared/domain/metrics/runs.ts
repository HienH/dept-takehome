import { answerId, EngineIdSchema } from "../answers"
import type {
  EngineId,
  FailedTurnFile,
  RawTurnFile,
  TurnNumber,
} from "../answers"
import type { Bookability, HandChecksFile, LabelFile } from "../labels"
import type { MetricsFile } from "../metrics"
import type { Question } from "../questions"

/** Why a run is left out of the numbers (SPEC decision 2), apart from its question's role. */
export type ExclusionReason =
  "failed" | "notCollected" | "noSearch" | "labelFailed" | "awaitingHandCheck"

interface RunBase {
  answerId: string
  question: Question
  engine: EngineId
  run: number
}

/** A run that counts: both turns collected, searched, labelled and settled. */
export interface ScoredRun extends RunBase {
  kind: "scored"
  /** Final "named": the hand check when there is one, else the agreed label. */
  named: boolean
  bookability: Bookability | "n/a"
  /** Every business the turn 1 answer named, as written. */
  businesses: string[]
  /** The business picked in turn 2, or "none". */
  pick: string
  pickIsBrand: boolean
  reasons: string[]
  citedDomains: string[]
}

export interface ExcludedRun extends RunBase {
  kind: "excluded"
  reason: ExclusionReason
}

export type RunResult = ScoredRun | ExcludedRun

interface RunFiles {
  turn1: RawTurnFile | undefined
  turn2: RawTurnFile | undefined
  /** The first missing turn has a failure file. */
  failed: boolean
  label: LabelFile | undefined
  handCheck: boolean | undefined
}

/** Every expected run (question x engine x run number), scored or excluded. */
export function scoreRuns(input: {
  questions: Question[]
  runsPerQuestion: number
  raws: RawTurnFile[]
  failures: FailedTurnFile[]
  labels: LabelFile[]
  handChecks: HandChecksFile
}): RunResult[] {
  const raws = new Map(
    input.raws.map((raw) => [turnKey(raw.answerId, raw.turn), raw]),
  )
  const failedTurns = new Set(
    input.failures.map((failure) => turnKey(failure.answerId, failure.turn)),
  )
  const labels = new Map(input.labels.map((label) => [label.answerId, label]))
  const handChecks = new Map(
    input.handChecks.map((check) => [check.answerId, check.brandNamed]),
  )
  const runNumbers = Array.from(
    { length: input.runsPerQuestion },
    (_, index) => index + 1,
  )

  return input.questions.flatMap((question) =>
    EngineIdSchema.options.flatMap((engine) =>
      runNumbers.map((run) => {
        const id = answerId(question.id, engine, run)
        const turn1 = raws.get(turnKey(id, 1))
        const turn2 = raws.get(turnKey(id, 2))
        return scoreRun(
          { answerId: id, question, engine, run },
          {
            turn1,
            turn2,
            failed: failedTurns.has(turnKey(id, turn1 ? 2 : 1)),
            label: labels.get(id),
            handCheck: handChecks.get(id),
          },
        )
      }),
    ),
  )
}

/** Exclusions are checked in this order, so each run has exactly one reason. */
function scoreRun(base: RunBase, files: RunFiles): RunResult {
  const exclude = (reason: ExclusionReason): ExcludedRun => ({
    ...base,
    kind: "excluded",
    reason,
  })
  const { turn1, turn2, label } = files
  if (!turn1 || !turn2) return exclude(files.failed ? "failed" : "notCollected")
  if (!turn1.reply.searchRan) return exclude("noSearch")
  if (!label?.result.ok || !label.result.turn2) return exclude("labelFailed")

  const { turn1: first, turn2: second } = label.result
  const named =
    files.handCheck ?? (first.needsHandCheck ? undefined : first.brandNamedCode)
  if (named === undefined) return exclude("awaitingHandCheck")

  const citations = [...turn1.reply.citations, ...turn2.reply.citations]
  return {
    ...base,
    kind: "scored",
    named,
    bookability: named ? first.bookabilityFromUrls : "n/a",
    businesses: first.businesses,
    pick: second.pick,
    pickIsBrand: second.pickIsBrand,
    reasons: second.reasons,
    citedDomains: [...new Set(citations.map((citation) => citation.domain))],
  }
}

function turnKey(id: string, turn: TurnNumber) {
  return `${id}--turn${turn}`
}

/** Separate questions are counted first; every other run by its own reason. */
export function countExclusions(runs: RunResult[]): MetricsFile["excluded"] {
  const excluded = {
    separate: 0,
    noSearch: 0,
    failed: 0,
    notCollected: 0,
    labelFailed: 0,
    awaitingHandCheck: 0,
  }
  for (const run of runs) {
    if (run.question.role === "separate") excluded.separate++
    else if (run.kind === "excluded") excluded[run.reason]++
  }
  return excluded
}
