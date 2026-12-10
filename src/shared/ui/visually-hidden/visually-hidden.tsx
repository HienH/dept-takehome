import styles from "./visually-hidden.module.css"
import type { VisuallyHiddenProps } from "./visually-hidden.types"

/** Read by screen readers, not shown on screen. */
export function VisuallyHidden({ role, children }: VisuallyHiddenProps) {
  return (
    <span role={role} className={styles.hidden}>
      {children}
    </span>
  )
}
