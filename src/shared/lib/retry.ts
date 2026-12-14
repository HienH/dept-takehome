import { setTimeout as sleep } from "node:timers/promises"
import { retry } from "../config"
import { AccountRefused } from "../domain"

/** Thrown when every attempt failed; `cause` is the last error. */
export class RetriesExhausted extends Error {
  constructor(
    readonly attempts: number,
    cause: unknown,
  ) {
    const reason = cause instanceof Error ? cause.message : String(cause)
    super(`Failed after ${attempts} attempts: ${reason}`, { cause })
    this.name = "RetriesExhausted"
  }
}

/**
 * The one retry wrapper for every outside call. Tries up to `tries` times with
 * a short wait, then rethrows the last error with the attempt count.
 * An error thrown by `onAttempt` (such as CallCapReached), or one that
 * `retryable` turns down, is not retried. AccountRefused (key failed, out of
 * credit) is rethrown after one try, as it is, so the operator sees the reason
 * rather than an attempt count.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  opts?: {
    tries?: number
    onAttempt?: () => void
    /** False for an error that asking again cannot fix; it is not retried. */
    retryable?: (error: unknown) => boolean
  },
): Promise<T> {
  const tries = opts?.tries ?? retry.tries
  if (tries < 1) throw new Error(`tries must be at least 1, got ${tries}`)
  let lastError: unknown
  for (let attempt = 1; attempt <= tries; attempt++) {
    if (attempt > 1) await sleep(retry.waitMs)
    opts?.onAttempt?.()
    try {
      return await fn()
    } catch (error) {
      if (error instanceof AccountRefused) throw error
      if (opts?.retryable?.(error) === false) {
        throw new RetriesExhausted(attempt, error)
      }
      lastError = error
    }
  }
  throw new RetriesExhausted(tries, lastError)
}
