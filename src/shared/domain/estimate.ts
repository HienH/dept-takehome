/** Paid calls one run makes. */
export interface RunCallEstimate {
  /** Calls to the tested models, every turn. */
  testedCalls: number
  labellerCalls: number
  /** Turn 1 calls, where web search always runs. */
  searchCalls: number
}

/** Worst-case paid calls for one run, the must-win third turn included. */
export function estimateRunCalls(_input: {
  questions: number
  mustWin: number
  runsPerQuestion: number
  engines: number
}): RunCallEstimate {
  throw new Error("not implemented")
}
