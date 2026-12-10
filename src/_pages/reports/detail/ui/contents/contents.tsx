import { auditParts, sections } from "../../config/sections"
import styles from "./contents.module.css"

/** Links to every part of the audit tab and its sections, so the report's shape shows at a glance. */
export function Contents() {
  return (
    <nav aria-labelledby="contents-heading" className={styles.contents}>
      <h2 id="contents-heading" className={styles.heading}>
        On this page
      </h2>
      <ol className={styles.parts}>
        {auditParts.map((part) => (
          <li key={part.id} className={styles.part}>
            <a href={`#${part.id}`} className={styles.partLink}>
              {part.title}
            </a>
            <ul className={styles.sections}>
              {part.sections.map((key) => (
                <li key={key}>
                  <a href={`#${sections[key].id}`}>{sections[key].title}</a>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </nav>
  )
}
