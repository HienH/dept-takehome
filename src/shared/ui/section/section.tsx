import styles from "./section.module.css"
import type { SectionProps } from "./section.types"

/** A labelled page section with a linkable anchor and an h3 heading; the page owns the h2s above it. */
export function Section({ id, title, children }: SectionProps) {
  const headingId = `${id}-heading`
  return (
    <section id={id} aria-labelledby={headingId} className={styles.section}>
      <h3 id={headingId}>{title}</h3>
      {children}
    </section>
  )
}
