import styles from "./group-card.module.css"
import type { GroupCardProps } from "./group-card.types"

/** One asked search group: its name, its searches and must win on one line, then its question. */
export function GroupCard({
  title,
  searches,
  mustWin,
  children,
}: GroupCardProps) {
  return (
    <li className={styles.card}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.line}>
        {searches}{" "}
        {/* The separator moves with must win when the line wraps. */}
        {mustWin && <span className={styles.end}>· {mustWin}</span>}
      </p>
      {children}
    </li>
  )
}
