import styles from "./action-error.module.css"
import type { ActionErrorProps } from "./action-error.types"

/** A failed action, announced as it appears, with the script output behind a disclosure. */
export function ActionError({ failure }: ActionErrorProps) {
  return (
    <div role="alert" className={styles.error}>
      <p className={styles.message}>{failure.message}</p>
      {failure.output && (
        <details>
          <summary className={styles.summary}>Script output</summary>
          <pre
            className={styles.output}
            role="region"
            aria-label="Script output"
            tabIndex={0}
          >
            {failure.output}
          </pre>
        </details>
      )}
    </div>
  )
}
