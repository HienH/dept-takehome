import { VisuallyHidden } from "../visually-hidden"
import styles from "./data-table.module.css"
import type { DataTableProps } from "./data-table.types"

/**
 * A table that scrolls sideways in its own container, so a wide table never
 * scrolls the page. The container is focusable so keyboard users can scroll it.
 */
export function DataTable({
  caption,
  hideCaption = false,
  children,
}: DataTableProps) {
  return (
    <div
      className={styles.scroller}
      role="region"
      aria-label={caption}
      tabIndex={0}
    >
      <table className={styles.table}>
        {hideCaption ? (
          <caption>
            <VisuallyHidden>{caption}</VisuallyHidden>
          </caption>
        ) : (
          <caption className={styles.caption}>{caption}</caption>
        )}
        {children}
      </table>
    </div>
  )
}
