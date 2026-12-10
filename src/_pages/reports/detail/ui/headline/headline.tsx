import { sections } from "../../config/sections"
import type { ReactNode } from "react"
import { hasWeightedVolume } from "@/shared/domain"
import type { AuditNames, Question, Rate } from "@/shared/domain"
import { formatList } from "@/shared/lib/format-list"
import { formatWhole } from "@/shared/lib/format-number"
import { formatPercent } from "@/shared/lib/format-percent"
import { engineNames } from "../../config/engine-names"
import { exclusionLabels, exclusions } from "../../config/exclusion-labels"
import { searchName } from "../../lib/search-name"
import { Panel } from "@/shared/ui/panel"
import { DotRows } from "./dot-rows"
import { EngineTable } from "./engine-table"
import styles from "./headline.module.css"
import type { HeadlineProps } from "./headline.types"

/**
 * The finding in one sentence on the brand panel, the two dot rows under it,
 * and the same numbers split by model below.
 */
export function Headline({
  audit,
  headline,
  perEngine,
  questions,
  keywordGroups,
  runs,
  excluded,
  collected,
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
      <Panel variant="brand">
        <div className={styles.finding}>
          <h2 id={headingId} className={styles.sentence}>
            {findingSentence(audit, headline.named.plain)}
          </h2>
          <p className={styles.split}>{engineSplit(audit, perEngine)}</p>
          <p className={styles.split}>
            {sampleLine(collected, headline.named.plain.total, excluded)}
          </p>
          <DotRows
            headline={headline}
            runs={runs.filter((run) => run.question.role !== "separate")}
            excluded={excluded}
          />
          {largest && largest.volume !== null && (
            <ul className={styles.note}>
              <li>
                <strong>
                  First figure
                  {headline.named.plain.share !== null &&
                    ` (${formatPercent(headline.named.plain.share)})`}
                  :
                </strong>{" "}
                counts every answer equally.
              </li>
              <li>
                <strong>
                  Second figure
                  {weighted.share !== null &&
                    ` (${formatPercent(weighted.share)})`}
                  :
                </strong>{" "}
                uses search data to give more weight to the most searched
                questions. For example, &ldquo;
                {searchName(largest, keywordGroups)}&rdquo; is searched{" "}
                {formatWhole(largest.volume)} times a month in {audit.city}, out
                of {formatWhole(weighted.totalVolume)} high-intent searches, so
                it gets a higher weight in the score.
              </li>
            </ul>
          )}
          <p className={styles.footnote}>*{questionsNote(audit, questions)}</p>
        </div>
      </Panel>
      <EngineTable perEngine={perEngine} />
    </section>
  )
}

/** "Clearsight is left out of 65% of ready-to-book answers in London." */
function findingSentence({ brand, city }: AuditNames, named: Rate): ReactNode {
  if (named.total === 0) {
    return `No ready-to-book answers about ${brand} in ${city} counted yet.`
  }
  const leftOut = named.total - named.count
  // Non-breaking spaces keep "left out of 65%" together; non-breaking hyphens
  // keep "ready-to-book" on one line.
  return (
    <>
      {brand} is{" "}
      <strong className={styles.figure}>
        {`left\u00a0out\u00a0of\u00a0${formatPercent(leftOut / named.total)}*`}
      </strong>{" "}
      {`of ready\u2011to\u2011book answers in ${city}.`}
    </>
  )
}

/**
 * "Based on 8 high-intent eye test booking questions. 1 question with lower
 * booking intent but high search demand isn't included in the headline
 * score." "High search demand" only when every separate question clears the
 * weighting bar.
 */
function questionsNote({ service }: AuditNames, questions: Question[]): string {
  const separate = questions.filter(({ role }) => role === "separate")
  const based = `Based on ${questions.length - separate.length} high-intent ${service} booking questions.`
  if (separate.length === 0) return based

  const one = separate.length === 1
  const demand = separate.every(({ volume }) => hasWeightedVolume(volume))
    ? " but high search demand"
    : ""
  return `${based} ${separate.length} ${one ? "question" : "questions"} with lower booking intent${demand} ${one ? "isn't" : "aren't"} included in the headline score.`
}

/** "ChatGPT named Specsavers in 9 of 24 answers. Gemini named it in 20 of 23." */
function engineSplit(
  { brand }: AuditNames,
  perEngine: HeadlineProps["perEngine"],
): string {
  return perEngine
    .map(({ engine, named: { plain } }, index) =>
      index === 0
        ? `${engineNames[engine]} named ${brand} in ${plain.count} of ${plain.total} answers.`
        : `${engineNames[engine]} named it in ${plain.count} of ${plain.total}.`,
    )
    .join(" ")
}

/**
 * "54 runs collected, 47 counted. Not counted: 6 on a lower-intent question,
 * reported on its own and 1 where the AI didn't search the web."
 */
function sampleLine(
  collected: HeadlineProps["collected"],
  counted: number,
  excluded: HeadlineProps["excluded"],
): string {
  const lead = `${collected.collectedRuns} runs collected, ${counted} counted.`
  const notCounted = exclusions
    .filter((reason) => excluded[reason] > 0)
    .map((reason) => `${excluded[reason]} ${exclusionLabels[reason]}`)
  return notCounted.length === 0
    ? lead
    : `${lead} Not counted: ${formatList(notCounted)}.`
}
