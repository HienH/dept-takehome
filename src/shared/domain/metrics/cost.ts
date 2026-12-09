import type { FailedTurnFile, RawTurnFile, TurnUsage } from "../answers"
import type { MetricsFile } from "../metrics"
import { sum } from "./rates"

/**
 * Tested-model calls count every attempt, retries and failed turns included.
 * Each helper usage entry is one helper call.
 */
export function costTotals(input: {
  raws: RawTurnFile[]
  failures: FailedTurnFile[]
  helperUsage: TurnUsage[]
}): MetricsFile["cost"] {
  const turns = [...input.raws, ...input.failures]
  return {
    testedUsd: sum(input.raws.map((raw) => raw.reply.usage.costUsd)),
    helperUsd: sum(input.helperUsage.map((usage) => usage.costUsd)),
    calls: {
      tested: sum(turns.map((turn) => turn.attempts)),
      helper: input.helperUsage.length,
    },
  }
}
