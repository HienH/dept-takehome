import { Disclosure } from "@/shared/ui/disclosure"
import styles from "./group-card.module.css"
import type { GroupCardProps } from "./group-card.types"

/**
 * One asked search group: its name, its volume and must win on one line, its
 * searches behind a click, then its question.
 */
export function GroupCard({
  title,
  searches,
  facts,
  mustWin,
  children,
}: GroupCardProps) {
  return (
    <li className={styles.card}>
      <h3 className={styles.title}>{title}</h3>
      {(facts || mustWin) && (
        <p className={styles.line}>
          {facts}
          {/* The separator moves with must win when the line wraps. */}
          {mustWin && (
            <span className={styles.end}>
              {facts && " · "}
              {mustWin}
            </span>
          )}
        </p>
      )}
      <Disclosure
        summary={`From ${searches.length} ${searches.length === 1 ? "search" : "searches"}`}
      >
        <ul className={styles.searches}>
          {searches.map((search) => (
            <li key={search}>&ldquo;{search}&rdquo;</li>
          ))}
        </ul>
      </Disclosure>
      {children}
    </li>
  )
}
