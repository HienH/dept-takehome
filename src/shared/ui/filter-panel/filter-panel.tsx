"use client"

import { useId } from "react"
import { useIsHydrated } from "./filter-panel.hooks"
import styles from "./filter-panel.module.css"
import type { FilterPanelProps } from "./filter-panel.types"

/**
 * The filter controls above a list, with a clear button and a live count.
 * They appear only once JavaScript runs; without it the controls could not
 * work, so the reader simply sees the whole list.
 */
export function FilterPanel({
  title,
  status,
  onClear,
  children,
}: FilterPanelProps) {
  const titleId = useId()
  const isHydrated = useIsHydrated()
  if (!isHydrated) return null

  return (
    <>
      <div role="group" aria-labelledby={titleId} className={styles.panel}>
        <p id={titleId} className={styles.title}>
          {title}
        </p>
        <div className={styles.fields}>{children}</div>
        <button type="button" className={styles.clear} onClick={onClear}>
          Clear filters
        </button>
      </div>
      <p role="status">{status}</p>
    </>
  )
}
