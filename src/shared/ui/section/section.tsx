import { Disclosure } from "../disclosure"
import styles from "./section.module.css"
import type { SectionProps } from "./section.types"

/**
 * A labelled page section with a linkable anchor. Its heading is an h3 under
 * a page's own h2, or an h2 when the section stands on its own. A collapsible
 * section starts closed, with the heading inside the toggle so the page
 * outline keeps it.
 */
export function Section({
  id,
  title,
  level = 3,
  collapsible = false,
  children,
}: SectionProps) {
  const headingId = `${id}-heading`
  const Heading = level === 2 ? "h2" : "h3"
  const heading = <Heading id={headingId}>{title}</Heading>
  return (
    <section id={id} aria-labelledby={headingId} className={styles.section}>
      {collapsible ? (
        <Disclosure summary={heading} className={styles.disclosure}>
          {children}
        </Disclosure>
      ) : (
        <>
          {heading}
          {children}
        </>
      )}
    </section>
  )
}
