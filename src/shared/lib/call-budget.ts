export class CallCapReached extends Error {
  constructor(cap: number) {
    super(`Call cap of ${cap} reached; the run stops here.`)
    this.name = "CallCapReached"
  }
}

export interface CallBudget {
  /** Takes one call from the budget; throws CallCapReached when none is left. */
  take(): void
  used(): number
}

/** Counts calls to the two tested models, retries included. */
export function createCallBudget(_cap: number, _used: number): CallBudget {
  throw new Error("not implemented")
}
