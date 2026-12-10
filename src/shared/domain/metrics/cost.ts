import { EngineIdSchema, engineOfAnswer } from "../answers"
import type { FailedTurnFile, RawTurnFile, TurnUsage } from "../answers"
import type { CompetitorsFile } from "../competitors"
import type { EvalResult } from "../eval"
import type { LabelFile } from "../labels"
import type { MetricsFile } from "../metrics"
import { sum } from "./collections"

/**
 * Tested-model calls count every attempt, retries and failed turns included.
 * Helper calls: one per label file, one merge, one per eval answer (the eval
 * saves their usage as one total), and one per other helper usage entry.
 */
export function costTotals(input: {
  raws: RawTurnFile[]
  failures: FailedTurnFile[]
  labels: LabelFile[]
  competitors: CompetitorsFile
  evalResult: EvalResult | null
  otherHelperUsage: TurnUsage[]
}): MetricsFile["cost"] {
  const turns = [...input.raws, ...input.failures]
  const helperUsage = [
    ...input.labels.map((label) => label.usage),
    input.competitors.usage,
    ...(input.evalResult ? [input.evalResult.usage] : []),
    ...input.otherHelperUsage,
  ]
  const evalCalls = input.evalResult?.brandNamed.total ?? 0
  return {
    testedUsd: sum(input.raws.map((raw) => raw.reply.usage.costUsd)),
    helperUsd: sum(helperUsage.map((usage) => usage.costUsd)),
    calls: {
      tested: sum(turns.map((turn) => turn.attempts)),
      helper:
        input.labels.length + 1 + evalCalls + input.otherHelperUsage.length,
    },
    byEngine: EngineIdSchema.options.map((engine) => ({
      engine,
      calls: sum(
        turns
          .filter((turn) => engineOfAnswer(turn.answerId) === engine)
          .map((turn) => turn.attempts),
      ),
      usd: sum(
        input.raws
          .filter((raw) => raw.engine === engine)
          .map((raw) => raw.reply.usage.costUsd),
      ),
    })),
  }
}
