/**
 * The one retry wrapper for every outside call. Tries up to `tries` times with
 * a short wait, then rethrows the last error with the attempt count.
 */
export function withRetry<T>(
  _fn: () => Promise<T>,
  _opts?: { tries?: number; waitMs?: number; onAttempt?: () => void },
): Promise<T> {
  throw new Error("not implemented")
}
