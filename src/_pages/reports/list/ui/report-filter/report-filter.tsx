"use client"

import { useState } from "react"
import { FilterPanel } from "@/shared/ui/filter-panel"
import { SelectField } from "@/shared/ui/select-field"
import styles from "./report-filter.module.css"
import type { ReportEntry, ReportFilterProps } from "./report-filter.types"

/** The option values that turn the filter off and pick reports with no set; a set's value always holds a "/". */
const all = "all"
const noSet = "none"

/**
 * Narrows the saved reports to one question set. Every card is always
 * rendered and non-matching ones are hidden; without JavaScript the reader
 * sees every report.
 */
export function ReportFilter({ entries }: ReportFilterProps) {
  const [setValue, setSetValue] = useState(all)
  const sets = [
    ...new Map(
      entries.flatMap(({ questionSet }) =>
        questionSet ? [[questionSet.value, questionSet] as const] : [],
      ),
    ).values(),
  ]
  const someHaveNoSet = entries.some(({ questionSet }) => !questionSet)
  const matches = (entry: ReportEntry) =>
    setValue === all || (entry.questionSet?.value ?? noSet) === setValue
  const shownCount = entries.filter(matches).length
  const noun = entries.length === 1 ? "report" : "reports"

  return (
    <>
      <FilterPanel
        title="Filter reports"
        status={`Showing ${shownCount} of ${entries.length} ${noun}`}
        onClear={() => setSetValue(all)}
      >
        {/* A set name is short: the field keeps to a readable width. */}
        <div className={styles.field}>
          <SelectField
            label="Question set"
            value={setValue}
            onChange={setSetValue}
            options={[
              { value: all, label: "All question sets" },
              ...sets,
              ...(someHaveNoSet
                ? [{ value: noSet, label: "No question set" }]
                : []),
            ]}
          />
        </div>
      </FilterPanel>

      <ul className={styles.list}>
        {entries.map((entry) => (
          <li key={entry.key} hidden={!matches(entry)}>
            {entry.card}
          </li>
        ))}
      </ul>
    </>
  )
}
