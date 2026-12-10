import { auditQuestions } from "../../config/sections"
import styles from "./contents.module.css"

/** Links to each question on the audit tab. */
export function Contents() {
  return (
    <nav aria-labelledby="contents-heading" className={styles.contents}>
      <h2 id="contents-heading" className={styles.heading}>
        On this page
      </h2>
      <ol className={styles.parts}>
        {auditQuestions.map(({ id, title }) => (
          <li key={id}>
            <a href={`#${id}`}>{title}</a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
