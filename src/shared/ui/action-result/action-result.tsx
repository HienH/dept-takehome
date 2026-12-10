import { ActionError } from "../action-error"
import { LoadingOverlay } from "../loading-overlay"
import styles from "./action-result.module.css"
import type { ActionResultProps } from "./action-result.types"

/**
 * The outcome of a form's action: running (the page loader), failed or done. The live region
 * is always in the page, so screen readers hear each new outcome.
 */
export function ActionResult({
  pendingText,
  failure,
  message,
}: ActionResultProps) {
  return (
    <div aria-live="polite">
      {pendingText ? (
        <LoadingOverlay message={pendingText} />
      ) : failure ? (
        <ActionError failure={failure} />
      ) : (
        message && <p className={styles.message}>{message}</p>
      )}
    </div>
  )
}
