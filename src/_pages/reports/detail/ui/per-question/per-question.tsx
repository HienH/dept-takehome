import { sections } from "../../config/sections"
import type { RunResult } from "@/shared/domain"
import { formatWhole } from "@/shared/lib/format-number"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import styles from "./per-question.module.css"
import type { PerQuestionProps } from "./per-question.types"

type ScoredRun = Extract<RunResult, { kind: "scored" }>

/**
 * For each customer question, how many answers mentioned the brand and how
 * many picked it: one dot per answer, most searched question first. Shows where the headline's "left
 * out" comes from. How each question counts is on the scan details tab.
 */
export function PerQuestion({
  audit,
  questions,
  runs,
  runsPerQuestion,
  engineCount,
}: PerQuestionProps) {
  const { brand } = audit
  const rows = questions
    .map((question) => {
      const scored = runs.filter(
        (run): run is ScoredRun =>
          run.kind === "scored" && run.question.id === question.id,
      )
      return { question, scored }
    })
    .toSorted((a, b) => (b.question.volume ?? 0) - (a.question.volume ?? 0))

  return (
    <Section {...sections.perQuestion}>
      <p>
        Same questions asked {runsPerQuestion * engineCount} times (
        {runsPerQuestion} times per model). Sorted by searches a month.
      </p>
      <DataTable
        caption={`${brand} mentioned and picked, by customer question`}
        hideCaption
      >
        <thead>
          <tr>
            <th scope="col">Customer question</th>
            <th scope="col">Searches a month</th>
            <th scope="col">Mentioned</th>
            <th scope="col">Picked</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ question, scored }) => (
            <tr key={question.id}>
              <th scope="row" className={styles.question}>
                {question.text}
                {question.role === "separate" && "*"}
              </th>
              <td>
                {question.volume === null
                  ? "No data"
                  : formatWhole(question.volume)}
              </td>
              <td className={styles.result}>
                <Dots runs={scored} hit={(run) => run.named} />
              </td>
              <td className={styles.result}>
                <Dots runs={scored} hit={(run) => run.pickIsBrand} />
              </td>
            </tr>
          ))}
        </tbody>
      </DataTable>
      {rows.some(({ question }) => question.role === "separate") && (
        <p className={styles.footnote}>
          *Lower booking intent, not included in the headline score.
        </p>
      )}
    </Section>
  )
}

/** One dot per answer, hits first so the dots read like a bar, then the count. */
function Dots({
  runs,
  hit,
}: {
  runs: ScoredRun[]
  hit: (run: ScoredRun) => boolean
}) {
  if (runs.length === 0) return "No answers counted"
  const ordered = runs.toSorted((a, b) => Number(hit(b)) - Number(hit(a)))
  return (
    <>
      <span className={styles.dots} aria-hidden="true">
        {ordered.map((run) => (
          <span
            key={run.answerId}
            className={hit(run) ? `${styles.dot} ${styles.hit}` : styles.dot}
          />
        ))}
      </span>
      {runs.filter(hit).length} of {runs.length}
    </>
  )
}
