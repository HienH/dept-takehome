import type { FailedTurnFile } from "@/shared/domain"
import { formatDateTime } from "@/shared/lib/format-date"
import styles from "./turn-parts.module.css"

/** What was asked on a turn, set off from the engine's reply below it. */
export function TurnPrompt({ prompt }: { prompt: string }) {
  return (
    <p className={styles.prompt}>
      <span className={styles.promptLabel}>Asked</span>
      {prompt}
    </p>
  )
}

/** A turn that still failed after its retries, with the saved error. */
export function TurnFailure({ failure }: { failure: FailedTurnFile }) {
  return (
    <p className={styles.failure}>
      Failed on {formatDateTime(failure.ukDateTime)} UK time after{" "}
      {failure.attempts} tries: {failure.error}
    </p>
  )
}

/** A turn with no saved reply and no saved failure. */
export function TurnMissing() {
  return <p className={styles.failure}>Not collected.</p>
}
