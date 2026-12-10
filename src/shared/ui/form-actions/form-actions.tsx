import styles from "./form-actions.module.css"
import type { FormActionsProps } from "./form-actions.types"

/** A form's buttons and links in one row that wraps on a phone. */
export function FormActions({ children }: FormActionsProps) {
  return <div className={styles.actions}>{children}</div>
}
