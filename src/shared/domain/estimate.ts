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
export function estimateRunCalls(_input: {
  questions: number
  mustWin: number
  runsPerQuestion: number
  engines: number
}): RunCallEstimate {
  throw new Error("not implemented")
}
