import type { MetricsFile, RunResult } from "@/shared/domain"
import { formatPercent } from "@/shared/lib/format-percent"
import { Count } from "@/shared/ui/count"
import { exclusionLabels, exclusions } from "../../config/exclusion-labels"
import styles from "./headline.module.css"

type PlainAndWeighted = MetricsFile["headline"]["named"]
type ScoredRun = Extract<RunResult, { kind: "scored" }>

interface DotRowsProps {
  headline: MetricsFile["headline"]
  /** The answers behind the headline: every question except separate ones. */
  runs: RunResult[]
}

/**
 * One dot per answer, named on the first row and picked on the second, in the
 * same column order, so the gap between the rows shows without a number. The
 * dots are hidden from screen readers; the counts beside them carry the meaning.
 */
export function DotRows({ headline, runs }: DotRowsProps) {
  const ordered = runs.toSorted((a, b) => dotRank(a) - dotRank(b))
  const leftOut = exclusions
    .map((reason) => ({
      reason,
      count: runs.filter(
        (run) => run.kind === "excluded" && run.reason === reason,
      ).length,
    }))
    .filter(({ count }) => count > 0)
  const leftOutCount = leftOut.reduce((total, { count }) => total + count, 0)

  return (
    <div className={styles.rows}>
      <DotRow
        label="Named in the answer"
        rate={headline.named}
        runs={ordered}
        hit={(run) => run.named}
      />
      <DotRow
        label="Picked when asked to choose"
        rate={headline.picked}
        runs={ordered}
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
          Not
        </span>
        {leftOutCount > 0 && (
          <span className={styles.key}>
            <span
              className={`${styles.dot} ${styles.excluded}`}
              aria-hidden="true"
            />
            {leftOutCount} {leftOutCount === 1 ? "answer" : "answers"} left out:{" "}
            {leftOut
              .map(({ reason, count }) => `${count} ${exclusionLabels[reason]}`)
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
  hit: (run: ScoredRun) => boolean
}

function DotRow({ label, rate, runs, hit }: DotRowProps) {
  return (
    <div className={styles.row}>
      <div className={styles.rowHead}>
        <p className={styles.rowLabel}>{label}</p>
        <p className={styles.figures}>
          <span>
            <Count {...rate.plain} />
          </span>
          <span>
            {rate.weighted.share === null
              ? "No weighted figure"
              : `${formatPercent(rate.weighted.share)} weighted by search volume`}
          </span>
        </p>
      </div>
      <div className={styles.dots} aria-hidden="true">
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
