import styles from "./form-status.module.css"
import type { FormStatusProps } from "./form-status.types"

/**
 * The outcome of a form's action. The live region is always in the page, so
 * screen readers hear each new outcome.
 */
export function FormStatus({ state, pending, pendingText }: FormStatusProps) {
  return (
    <div aria-live="polite">
      {pending ? (
        <p>{pendingText}</p>
      ) : state.error ? (
        <div role="alert" className={styles.error}>
          <p>
            <strong>Problem:</strong> {state.error}
          </p>
          {state.output && <pre className={styles.output}>{state.output}</pre>}
        </div>
      ) : (
        state.message && <p className={styles.message}>{state.message}</p>
      )}
    </div>
  )
}
