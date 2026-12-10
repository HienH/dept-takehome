import type { ReactNode } from "react"
import styles from "./disclosure.module.css"

/**
 * A section that opens and closes, closed by default: the native details
 * element, so keyboards and screen readers work without script. Inputs
 * inside are still sent with their form when it is closed.
 */
export function Disclosure({
  summary,
  children,
}: {
  summary: ReactNode
  children: ReactNode
}) {
  return (
    <details className={styles.disclosure}>
      <summary className={styles.summary}>{summary}</summary>
      <div className={styles.body}>{children}</div>
    </details>
  )
}
