import { sections } from "../../config/sections"
import styles from "./contents.module.css"

/** A quiet list of links to every section, for a long report. */
export function Contents() {
  return (
    <nav aria-labelledby="contents-heading" className={styles.contents}>
      <h2 id="contents-heading" className={styles.heading}>
        On this page
      </h2>
      <ul className={styles.list}>
        {Object.values(sections).map(({ id, title }) => (
          <li key={id}>
            <a href={`#${id}`}>{title}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
