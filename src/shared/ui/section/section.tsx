import styles from "./section.module.css"
import type { SectionProps } from "./section.types"

/** A labelled page section with a linkable anchor and an h2 heading. */
export function Section({ id, title, children }: SectionProps) {
  const headingId = `${id}-heading`
  return (
    <section id={id} aria-labelledby={headingId} className={styles.section}>
      <h2 id={headingId}>{title}</h2>
      {children}
    </section>
  )
}
