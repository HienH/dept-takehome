import { sections } from "../../config/sections"
import type { AuditNames, Rate } from "@/shared/domain"
import { formatWhole } from "@/shared/lib/format-number"
import { formatPercent } from "@/shared/lib/format-percent"
import { Panel } from "@/shared/ui/panel"
import { DotRows } from "./dot-rows"
import { EngineTable } from "./engine-table"
import styles from "./headline.module.css"
import type { HeadlineProps } from "./headline.types"

/**
 * The finding in one sentence on the navy panel, the two dot rows under it,
 * and the same numbers split by model below.
 */
export function Headline({
  audit,
  headline,
  perEngine,
  questions,
  runs,
  excluded,
}: HeadlineProps) {
  const { weighted } = headline.named
  const largest = questions.find(
    (question) => question.id === weighted.largestQuestionId,
  )

  const headingId = `${sections.headline.id}-heading`

  return (
    <section
      id={sections.headline.id}
      aria-labelledby={headingId}
      className={styles.section}
    >
      <Panel variant="navy">
        <div className={styles.finding}>
          <h2 id={headingId} className={styles.sentence}>
            {findingSentence(audit, headline.named.plain)}
          </h2>
          <DotRows
            headline={headline}
            runs={runs.filter((run) => run.question.role !== "separate")}
            excluded={excluded}
          />
          {largest && weighted.largestWeightShare !== null && (
            <p className={styles.note}>
              Weighted figures count each question by its monthly searches in{" "}
              {audit.city}, {formatWhole(weighted.totalVolume)} in all. The
              largest, &ldquo;{largest.text}&rdquo;, carries{" "}
              {formatPercent(weighted.largestWeightShare)} of that weight.
            </p>
          )}
        </div>
      </Panel>
      <EngineTable perEngine={perEngine} />
    </section>
  )
}

/** "Clearsight is left out of 31 of 48 ready-to-book answers in London." */
function findingSentence({ brand, city }: AuditNames, named: Rate): string {
  if (named.total === 0) {
    return `No ready-to-book answers about ${brand} in ${city} counted yet.`
  }
  const leftOut = named.total - named.count
  // Non-breaking spaces keep "31 of 48" together; non-breaking hyphens keep
  // "ready-to-book" on one line.
  return `${brand} is left out of ${leftOut}\u00a0of\u00a0${named.total} ready\u2011to\u2011book answers in ${city}.`
}
