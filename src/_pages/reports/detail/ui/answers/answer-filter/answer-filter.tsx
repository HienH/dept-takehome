"use client"

import { FilterPanel } from "@/shared/ui/filter-panel"
import { SelectField } from "@/shared/ui/select-field"
import { useAnswerFilters } from "./answer-filter.hooks"
import styles from "./answer-filter.module.css"
import type { AnswerFilterProps } from "./answer-filter.types"
import { all, matchesFilters } from "./filters"

/**
 * Narrows the answer list by question, engine and whether the brand was named.
 * Every card is always rendered and non-matching ones are hidden, so anchors
 * keep working. Without JavaScript the reader sees every answer.
 */
export function AnswerFilter({
  brand,
  questions,
  engines,
  entries,
}: AnswerFilterProps) {
  const { filters, setFilter, clearFilters } = useAnswerFilters()
  const shownCount = entries.filter((entry) =>
    matchesFilters(entry, filters),
  ).length

  return (
    <>
      <FilterPanel
        title="Filter answers"
        status={`Showing ${shownCount} of ${entries.length} results`}
        onClear={clearFilters}
        collapsible
      >
        <SelectField
          label="Question"
          wide
          value={filters.questionId}
          onChange={(value) => setFilter("questionId", value)}
          options={[
            { value: all, label: "All questions" },
            ...questions.map(({ id, text }) => ({ value: id, label: text })),
          ]}
        />
        <SelectField
          label="Engine"
          value={filters.engine}
          onChange={(value) => setFilter("engine", value)}
          options={[
            { value: all, label: "Both engines" },
            ...engines.map(({ id, name }) => ({ value: id, label: name })),
          ]}
        />
        <SelectField
          label={`${brand} in the answer`}
          value={filters.named}
          onChange={(value) => setFilter("named", value)}
          options={[
            { value: all, label: "Any" },
            { value: "named", label: "Named" },
            { value: "notNamed", label: "Not named" },
            { value: "notCounted", label: "Left out of the numbers" },
          ]}
        />
      </FilterPanel>

      <ul className={styles.list}>
        {entries.map((entry) => (
          <li key={entry.id} hidden={!matchesFilters(entry, filters)}>
            {entry.card}
          </li>
        ))}
      </ul>
    </>
  )
}
