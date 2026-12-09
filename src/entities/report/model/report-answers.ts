import { answerId, EngineIdSchema, scoreRuns } from "@/shared/domain"
import type { RawTurnFile } from "@/shared/domain"
import type { ReportAnswer, ReportTurn } from "./report-data"

type RunFiles = Parameters<typeof scoreRuns>[0]

/**
 * Every expected answer in scoreRuns order (question, engine, run): its result
 * from scoreRuns, plus the saved files behind it for the raw answers section.
 */
export function buildReportAnswers(files: RunFiles): ReportAnswer[] {
  const runNumbers = runNumbersById(files)
  const raws = groupByAnswer(files.raws)
  const failures = groupByAnswer(files.failures)
  const labels = new Map(files.labels.map((label) => [label.answerId, label]))
  const handChecks = new Map(
    files.handChecks.map((check) => [check.answerId, check.brandNamed]),
  )

  return scoreRuns(files).map((result) => {
    const run = runNumbers.get(result.answerId)
    if (run === undefined) {
      throw new Error(`No run number for answer ${result.answerId}`)
    }
    const turns = raws.get(result.answerId) ?? []
    return {
      result,
      run,
      turn1: reportTurn(turns.find((raw) => raw.turn === 1)),
      turn2: reportTurn(turns.find((raw) => raw.turn === 2)),
      failures: (failures.get(result.answerId) ?? []).toSorted((a, b) =>
        a.ukDateTime.localeCompare(b.ukDateTime),
      ),
      label: labels.get(result.answerId) ?? null,
      handCheck: handChecks.get(result.answerId) ?? null,
    }
  })
}

/** The run number of every expected answer id, built with the domain's answerId. */
function runNumbersById(files: RunFiles): Map<string, number> {
  const runNumbers = new Map<string, number>()
  for (const question of files.questions) {
    for (const engine of EngineIdSchema.options) {
      for (let run = 1; run <= files.runsPerQuestion; run++) {
        runNumbers.set(answerId(question.id, engine, run), run)
      }
    }
  }
  return runNumbers
}

function reportTurn(raw: RawTurnFile | undefined): ReportTurn | null {
  if (!raw) return null
  const { text, citations, searchRan, modelId, modelReported } = raw.reply
  return {
    prompt: raw.prompt,
    ukDateTime: raw.ukDateTime,
    text,
    citations,
    searchRan,
    modelId,
    modelReported,
  }
}

function groupByAnswer<T extends { answerId: string }>(
  items: T[],
): Map<string, T[]> {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    groups.set(item.answerId, [...(groups.get(item.answerId) ?? []), item])
  }
  return groups
}
