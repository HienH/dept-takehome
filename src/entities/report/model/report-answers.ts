import { scoreRuns } from "@/shared/domain"
import type { FailedTurnFile, RawTurnFile } from "@/shared/domain"
import type { ReportAnswer, ReportTurn, WhyNotNamed } from "./report-data"

type RunFiles = Parameters<typeof scoreRuns>[0]

/**
 * Every expected answer in scoreRuns order (question, engine, run): its result
 * from scoreRuns, plus the saved files behind it for the raw answers section.
 * Turn 3, the must-win follow-up, is kept apart from the two measured turns.
 */
export function buildReportAnswers(files: RunFiles): ReportAnswer[] {
  const raws = groupByAnswer(files.raws)
  const failures = groupByAnswer(files.failures)
  const labels = new Map(files.labels.map((label) => [label.answerId, label]))
  const handChecks = new Map(
    files.handChecks.map((check) => [check.answerId, check.brandNamed]),
  )

  return scoreRuns(files).map((result) => {
    const turns = raws.get(result.answerId) ?? []
    const failed = (failures.get(result.answerId) ?? []).toSorted((a, b) =>
      a.ukDateTime.localeCompare(b.ukDateTime),
    )
    return {
      result,
      run: result.run,
      turn1: reportTurn(turns.find((raw) => raw.turn === 1)),
      turn2: reportTurn(turns.find((raw) => raw.turn === 2)),
      failures: failed.filter((failure) => failure.turn !== 3),
      whyNotNamed: whyNotNamed(
        turns.find((raw) => raw.turn === 3),
        failed.filter((failure) => failure.turn === 3),
      ),
      label: labels.get(result.answerId) ?? null,
      handCheck: handChecks.get(result.answerId) ?? null,
    }
  })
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

/** The follow-up's reply, else its latest failure, else null (not asked). */
function whyNotNamed(
  raw: RawTurnFile | undefined,
  failures: FailedTurnFile[],
): WhyNotNamed | null {
  const turn = reportTurn(raw)
  if (turn) return { kind: "reply", turn }
  const failure = failures.at(-1)
  return failure ? { kind: "failed", failure } : null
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
