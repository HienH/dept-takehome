import styles from "./visually-hidden.module.css"
import type { VisuallyHiddenProps } from "./visually-hidden.types"

/** Read by screen readers, not shown on screen. */
export function VisuallyHidden({ children }: VisuallyHiddenProps) {
  return <span className={styles.hidden}>{children}</span>
}
