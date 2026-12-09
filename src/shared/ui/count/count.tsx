import { formatPercent } from "@/shared/lib/format-percent"
import styles from "./count.module.css"
import type { CountProps } from "./count.types"

/** "31 of 48 (65%)": a share never travels without its counts. */
export function Count({ count, total, share }: CountProps) {
  return (
    <span className={styles.count}>
      {count} of {total}
      {share !== null && ` (${formatPercent(share)})`}
    </span>
  )
}
