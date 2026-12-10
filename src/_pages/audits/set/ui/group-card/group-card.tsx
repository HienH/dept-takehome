import { SearchList } from "../search-list"
import styles from "./group-card.module.css"
import type { GroupCardProps } from "./group-card.types"

/** One asked search group: its name and volume, its question with must win beside it, then its searches, closed. */
export function GroupCard({
  title,
  facts,
  searches,
  mustWin,
  children,
}: GroupCardProps) {
  return (
    <li className={styles.card}>
      <h3 className={styles.title}>{title}</h3>
      {facts && <p className={styles.line}>{facts}</p>}
      <div className={styles.question}>
        <div className={styles.box}>{children}</div>
        {mustWin && <div className={styles.mustWin}>{mustWin}</div>}
      </div>
      <SearchList searches={searches} />
    </li>
  )
}
