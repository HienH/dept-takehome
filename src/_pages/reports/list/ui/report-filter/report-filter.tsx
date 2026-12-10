"use client"

import { useState } from "react"
import { FilterPanel } from "@/shared/ui/filter-panel"
import { SelectField } from "@/shared/ui/select-field"
import {
  all,
  filterKeys,
  filterLabels,
  matchesFilters,
  noFilters,
} from "./filters"
import styles from "./report-filter.module.css"
import type { ReportFilterProps } from "./report-filter.types"

/**
 * The saved reports, narrowed by brand, service and city. Each card is
 * rendered on the server; without JavaScript the reader sees every report.
 */
export function ReportFilter({ entries }: ReportFilterProps) {
  const [filters, setFilters] = useState(noFilters)
  const shown = entries.filter(({ audit }) => matchesFilters(audit, filters))
  const noun = entries.length === 1 ? "report" : "reports"

  return (
    <div className={styles.filter}>
      <FilterPanel
        title="Filter reports"
        status={`Showing ${shown.length} of ${entries.length} ${noun}`}
        onClear={() => setFilters(noFilters)}
      >
        {filterKeys.map((key) => (
          <SelectField
            key={key}
            label={filterLabels[key].label}
            value={filters[key]}
            onChange={(value) =>
              setFilters((current) => ({ ...current, [key]: value }))
            }
            options={[
              { value: all, label: filterLabels[key].all },
              ...distinct(entries.map(({ audit }) => audit[key])).map(
                (value) => ({ value, label: value }),
              ),
            ]}
          />
        ))}
      </FilterPanel>

      {shown.length > 0 ? (
        <ul className={styles.list}>
          {shown.map((entry) => (
            <li key={entry.key}>{entry.card}</li>
          ))}
        </ul>
      ) : (
        <p>No saved report matches these filters.</p>
      )}
    </div>
  )
}

/** Each value once, in alphabetical order. */
function distinct(values: string[]): string[] {
  return [...new Set(values)].toSorted((a, b) => a.localeCompare(b))
}
