import { describe, expect, it } from "vitest"
import { estimateRunCalls } from "./estimate"

describe("estimateRunCalls", () => {
  it("counts two turns per run and a worst-case turn 3 per must-win run", () => {
    expect(
      estimateRunCalls({
        questions: 10,
        mustWin: 1,
        runsPerQuestion: 3,
        engines: 2,
      }),
    ).toEqual({ testedCalls: 126, labellerCalls: 60, searchCalls: 60 })
  })

  it("matches the spec's 180 tested calls for 15 questions and no must win", () => {
    expect(
      estimateRunCalls({
        questions: 15,
        mustWin: 0,
        runsPerQuestion: 3,
        engines: 2,
      }).testedCalls,
    ).toBe(180)
  })
})
