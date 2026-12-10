import styles from "./share-bar.module.css"
import type { ShareBarProps } from "./share-bar.types"

/** A bar for count out of total. Hidden from screen readers: the count beside it says the same. */
export function ShareBar({ count, total, className }: ShareBarProps) {
  const width = total === 0 ? 0 : (count / total) * 100
  return (
    <span
      className={className ? `${styles.track} ${className}` : styles.track}
      aria-hidden="true"
    >
      <span className={styles.bar} style={{ width: `${width}%` }} />
    </span>
  )
}
