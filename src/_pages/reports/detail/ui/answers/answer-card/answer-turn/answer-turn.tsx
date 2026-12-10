import { formatDateTime } from "@/shared/lib/format-date"
import { AnswerText } from "../answer-text"
import styles from "./answer-turn.module.css"
import type { AnswerTurnProps } from "./answer-turn.types"

/** One turn as the engine answered it, or why there is no answer. */
export function AnswerTurn({ turn, saved, failures }: AnswerTurnProps) {
  return (
    <div className={styles.turn}>
      <h5 className={styles.title}>Turn {turn}</h5>
      {failures.map((failure) => (
        <p key={failure.ukDateTime} className={styles.failure}>
          Failed on {formatDateTime(failure.ukDateTime)} UK time after{" "}
          {failure.attempts} tries: {failure.error}
        </p>
      ))}
      {saved ? (
        <>
          <p className={styles.prompt}>
            <span className={styles.promptLabel}>Asked</span>
            {saved.prompt}
          </p>
          <p className={styles.meta}>
            {formatDateTime(saved.ukDateTime)} UK time, model{" "}
            {saved.modelReported}, web search{" "}
            {saved.searchRan ? "ran" : "did not run"}
          </p>
          <AnswerText text={saved.text} />
          {saved.citations.length > 0 && (
            <>
              <p className={styles.sourcesTitle}>Sources cited</p>
              <ol className={styles.sources}>
                {saved.citations.map((citation, index) => (
                  <li key={`${index}-${citation.url}`}>
                    <a href={citation.url}>
                      {citation.title ?? citation.domain}
                    </a>{" "}
                    <span className={styles.domain}>
                      {citation.title && citation.domain}
                      {citation.title && !citation.resolved && ", "}
                      {!citation.resolved && "redirect link not resolved"}
                    </span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </>
      ) : (
        failures.length === 0 && (
          <p className={styles.failure}>Not collected.</p>
        )
      )}
    </div>
  )
}
