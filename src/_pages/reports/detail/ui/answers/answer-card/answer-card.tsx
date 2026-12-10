import type { ReportAnswer } from "@/entities/report"
import { engineNames } from "../../../config/engine-names"
import { answerAnchorId, runNumbers } from "../../../lib/answer-anchor"
import { capitalise } from "../../../lib/capitalise"
import styles from "./answer-card.module.css"
import type { AnswerCardProps } from "./answer-card.types"
import { AnswerLabels } from "./answer-labels"
import { answerStatus } from "./answer-status"
import { AnswerTurn } from "./answer-turn"

/**
 * The runs of one question on one engine that came out the same way, closed
 * by default: the summary says what happened, and opening it shows the first
 * run's two turns and labels. The other runs stay one click further away. A
 * link to any of these runs opens it (see the answer filter).
 */
export function AnswerCard({ brand, runs }: AnswerCardProps) {
  const [first, ...rest] = runs
  const { result } = first

  return (
    <details id={answerAnchorId(result)} className={styles.card}>
      <summary className={styles.summary}>
        <h4>{result.question.text}</h4>
        <span className={styles.meta}>
          {engineNames[result.engine]}, {runNumbers(runs)}
        </span>
        <span className={styles.status}>{answerStatus(result, brand)}</span>
      </summary>
      <div className={styles.body}>
        {rest.length > 0 && (
          <p className={styles.meta}>
            {capitalise(runNumbers(runs))} came out the same way. Run{" "}
            {first.run} is shown.
          </p>
        )}
        <RunDetail brand={brand} answer={first} />
        {rest.map((answer) => (
          <details key={answer.result.answerId} className={styles.other}>
            <summary className={styles.otherSummary}>
              Read run {answer.run}
            </summary>
            <div className={styles.body}>
              <RunDetail brand={brand} answer={answer} />
            </div>
          </details>
        ))}
      </div>
    </details>
  )
}

/** One run's labels and both turns. */
function RunDetail({ brand, answer }: { brand: string; answer: ReportAnswer }) {
  const { turn1, turn2, failures } = answer
  return (
    <>
      <AnswerLabels brand={brand} answer={answer} />
      <div className={styles.turns}>
        <AnswerTurn
          turn={1}
          saved={turn1}
          failures={failures.filter((failure) => failure.turn === 1)}
        />
        <AnswerTurn
          turn={2}
          saved={turn2}
          failures={failures.filter((failure) => failure.turn === 2)}
        />
      </div>
    </>
  )
}
