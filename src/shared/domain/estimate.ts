import { z } from "zod"

/** Paid calls one run makes. */
export const RunCallEstimateSchema = z.object({
  /** Calls to the tested models, every turn. */
  testedCalls: z.number().int(),
  labellerCalls: z.number().int(),
  /** Turn 1 calls, where web search always runs. */
  searchCalls: z.number().int(),
})
export type RunCallEstimate = z.infer<typeof RunCallEstimateSchema>

/** Worst-case paid calls for one run, the must-win third turn included. */
export function estimateRunCalls(input: {
  questions: number
  mustWin: number
  runsPerQuestion: number
  engines: number
}): RunCallEstimate {
  const runs = input.engines * input.runsPerQuestion
  const turnOneCalls = input.questions * runs
  return {
    // Two turns on every question, plus turn 3 on every must-win run.
    testedCalls: turnOneCalls * 2 + input.mustWin * runs,
    labellerCalls: turnOneCalls,
    searchCalls: turnOneCalls,
  }
}
