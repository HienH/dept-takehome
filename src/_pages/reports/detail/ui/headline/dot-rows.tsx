import type { CSSProperties } from "react"
import type { MetricsFile, RunResult } from "@/shared/domain"
import { formatPercent } from "@/shared/lib/format-percent"
import { Count } from "@/shared/ui/count"
import { exclusionLabels, exclusions } from "../../config/exclusion-labels"
import styles from "./headline.module.css"

type PlainAndWeighted = MetricsFile["headline"]["named"]
type ScoredRun = Extract<RunResult, { kind: "scored" }>

/**
 * The most dot columns that fit the panel at each breakpoint in
 * headline.module.css, from the narrowest screen up.
 */
const maxColumns = { base: 10, sm: 12, md: 16, lg: 26, xl: 36 }

interface DotRowsProps {
  headline: MetricsFile["headline"]
  /** The answers behind the headline, one dot each: every question except separate ones. */
  runs: RunResult[]
  /** The saved exclusion counts the legend names. */
  excluded: MetricsFile["excluded"]
}

/**
 * One dot per answer, named on the first row and picked on the second, in the
 * same column order, so the gap between the rows shows without a number. The
 * dots are hidden from screen readers; the counts beside them carry the meaning.
 */
export function DotRows({ headline, runs, excluded }: DotRowsProps) {
  const ordered = runs.toSorted((a, b) => dotRank(a) - dotRank(b))
  const columns = evenColumns(runs.length)
  // Separate questions are not in the headline, so they have no dots.
  const leftOut = exclusions.filter(
    (reason) => reason !== "separate" && excluded[reason] > 0,
  )
  const leftOutCount = leftOut.reduce(
    (total, reason) => total + excluded[reason],
    0,
  )

  return (
    <div className={styles.rows}>
      <DotRow
        label="Named in the answer"
        rate={headline.named}
        runs={ordered}
        columns={columns}
        hit={(run) => run.named}
      />
      <DotRow
        label="Picked when asked to choose"
        rate={headline.picked}
        runs={ordered}
        columns={columns}
        hit={(run) => run.pickIsBrand}
      />
      <p className={styles.legend}>
        <span>One dot per answer.</span>
        <span className={styles.key}>
          <span className={`${styles.dot} ${styles.hit}`} aria-hidden="true" />
          Named or picked
        </span>
        <span className={styles.key}>
          <span className={styles.dot} aria-hidden="true" />
          Not named or picked
        </span>
        {leftOutCount > 0 && (
          <span className={`${styles.key} ${styles.keyLong}`}>
            <span
              className={`${styles.dot} ${styles.excluded}`}
              aria-hidden="true"
            />
            {leftOutCount} {leftOutCount === 1 ? "answer" : "answers"} not
            counted:{" "}
            {leftOut
              .map((reason) => `${excluded[reason]} ${exclusionLabels[reason]}`)
              .join(", ")}
          </span>
        )}
      </p>
    </div>
  )
}

interface DotRowProps {
  label: string
  rate: PlainAndWeighted
  runs: RunResult[]
  columns: CSSProperties
  hit: (run: ScoredRun) => boolean
}

function DotRow({ label, rate, runs, columns, hit }: DotRowProps) {
  return (
    <div className={styles.row}>
      <div className={styles.rowHead}>
        <p className={styles.rowTitle}>
          <span>{label}</span>
          <span className={styles.rowCount}>
            <Count {...rate.plain} />
          </span>
        </p>
        <p className={styles.weighted}>
          {rate.weighted.share === null
            ? "No search volume figure"
            : `${formatPercent(rate.weighted.share)} weighted by searches`}
        </p>
      </div>
      <div className={styles.dots} style={columns} aria-hidden="true">
        {runs.map((run) => (
          <span key={run.answerId} className={dotClass(run, hit)} />
        ))}
      </div>
    </div>
  )
}

function dotClass(run: RunResult, hit: DotRowProps["hit"]): string {
  if (run.kind === "excluded") return `${styles.dot} ${styles.excluded}`
  return hit(run) ? `${styles.dot} ${styles.hit}` : `${styles.dot}`
}

/** Named and picked first, then named only, picked only, neither; left-out answers last. */
function dotRank(run: RunResult): number {
  if (run.kind === "excluded") return 4
  return (run.named ? 0 : 2) + (run.pickIsBrand ? 0 : 1)
}

/**
 * Column counts that split the dots into equal rows at each breakpoint, so no
 * row ends ragged: 51 dots in 26 columns make rows of 26 and 25. Both rows of
 * dots share them, so each column is the same answer.
 */
function evenColumns(count: number): CSSProperties {
  const columns = (max: number) => {
    const rows = Math.max(1, Math.ceil(count / max))
    return Math.max(1, Math.ceil(count / rows))
  }
  return Object.fromEntries(
    Object.entries(maxColumns).map(([size, max]) => [
      `--columns-${size}`,
      columns(max),
    ]),
  )
}
