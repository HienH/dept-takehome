import styles from "./left-out.module.css"
import type { LeftOutProps } from "./left-out.types"

/** The searches the set never asks about, each with its reason; closed by default. */
export function LeftOut({ searches }: LeftOutProps) {
  if (searches.length === 0) return null
  return (
    <details className={styles.disclosure}>
      <summary className={styles.summary}>
        Left out of the questions ({searches.length}{" "}
        {searches.length === 1 ? "search" : "searches"})
      </summary>
      <ul className={styles.list}>
        {searches.map(({ keyword, reason }) => (
          <li key={keyword} className={styles.search}>
            <span className={styles.keyword}>&ldquo;{keyword}&rdquo;</span>
            <span className={styles.reason}>{reason}</span>
          </li>
        ))}
      </ul>
    </details>
  )
}
