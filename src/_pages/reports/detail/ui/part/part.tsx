import type { PartProps } from "./part.types"
import styles from "./part.module.css"

/** One of the report's four parts: an h2 with a one-line summary, then its sections. */
export function Part({ id, title, summary, children }: PartProps) {
  const headingId = `${id}-heading`
  return (
    <section id={id} aria-labelledby={headingId} className={styles.part}>
      <header className={styles.header}>
        <h2 id={headingId}>{title}</h2>
        <p className={styles.summary}>{summary}</p>
      </header>
      {children}
    </section>
  )
}
