"use client"

import { useId, useState } from "react"
import { useIsHydrated } from "./filter-panel.hooks"
import styles from "./filter-panel.module.css"
import type { FilterPanelProps } from "./filter-panel.types"

/**
 * The filter controls above a list, with a clear button and a live count.
 * They appear only once JavaScript runs; without it the controls could not
 * work, so the reader simply sees the whole list. A collapsible panel starts
 * closed behind a button; the count stays visible either way.
 */
export function FilterPanel({
  title,
  status,
  onClear,
  collapsible = false,
  children,
}: FilterPanelProps) {
  const titleId = useId()
  const panelId = useId()
  const isHydrated = useIsHydrated()
  const [isOpen, setIsOpen] = useState(!collapsible)
  if (!isHydrated) return null

  return (
    <>
      {collapsible && (
        <button
          id={titleId}
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((open) => !open)}
        >
          {title}
          <span className={styles.chevron} aria-hidden="true" />
        </button>
      )}
      <div
        id={panelId}
        role="group"
        aria-labelledby={titleId}
        className={styles.panel}
        hidden={!isOpen}
      >
        {!collapsible && (
          <p id={titleId} className={styles.title}>
            {title}
          </p>
        )}
        <div className={styles.fields}>{children}</div>
        <button type="button" className={styles.clear} onClick={onClear}>
          Clear filters
        </button>
      </div>
      <p role="status">{status}</p>
    </>
  )
}
