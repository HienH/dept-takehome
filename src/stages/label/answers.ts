import type { RawTurnFile } from "../../shared/domain"

/** One answer: both turns of one run. Turn 2 is null when it was not collected. */
export interface Answer {
  turn1: RawTurnFile
  turn2: RawTurnFile | null
}

/** Pairs the raw turns by answer id. Turn 1 is always saved before turn 2. */
export function groupAnswers(raws: RawTurnFile[]): Map<string, Answer> {
  const turn2s = new Map(
    raws.filter((raw) => raw.turn === 2).map((raw) => [raw.answerId, raw]),
  )
  return new Map(
    raws
      .filter((raw) => raw.turn === 1)
      .map((turn1) => [
        turn1.answerId,
        { turn1, turn2: turn2s.get(turn1.answerId) ?? null },
      ]),
  )
}
