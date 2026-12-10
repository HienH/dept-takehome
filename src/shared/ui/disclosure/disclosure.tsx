import styles from "./disclosure.module.css"
import type { DisclosureProps } from "./disclosure.types"

/** Closed until opened: the whole summary row is the toggle, with a chevron on the right. */
export function Disclosure({ summary, children, className }: DisclosureProps) {
  return (
    <details
      className={
        className ? `${styles.disclosure} ${className}` : styles.disclosure
      }
    >
      <summary className={styles.summary}>{summary}</summary>
      {children}
    </details>
  )
}
