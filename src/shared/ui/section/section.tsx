import styles from "./section.module.css"
import type { SectionProps } from "./section.types"

/**
 * A labelled page section with a linkable anchor. Its heading is an h3 under
 * a page's own h2, or an h2 when the section stands on its own.
 */
export function Section({ id, title, level = 3, children }: SectionProps) {
  const headingId = `${id}-heading`
  const Heading = level === 2 ? "h2" : "h3"
  return (
    <section id={id} aria-labelledby={headingId} className={styles.section}>
      <Heading id={headingId}>{title}</Heading>
      {children}
    </section>
  )
}
