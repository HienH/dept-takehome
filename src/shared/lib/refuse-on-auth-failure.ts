import { AccountRefused } from "../domain"

const authStatuses = new Set([401, 403])

/** True for an SDK error whose HTTP status says the key was refused. */
export function hasAuthStatus(error: unknown): boolean {
  const status =
    typeof error === "object" && error !== null && "status" in error
      ? error.status
      : undefined
  return typeof status === "number" && authStatuses.has(status)
}

/**
 * Runs one SDK call; a refused key becomes AccountRefused naming the key to
 * fix, which the retry wrapper never retries. `isAuthFailure` covers an API
 * that reports a bad key some other way.
 */
export async function refuseOnAuthFailure<T>(
  service: string,
  keyName: string,
  call: () => Promise<T>,
  isAuthFailure: (error: unknown) => boolean = hasAuthStatus,
): Promise<T> {
  try {
    return await call()
  } catch (error) {
    if (isAuthFailure(error)) throw AccountRefused.keyFailed(service, keyName)
    throw error
  }
}
