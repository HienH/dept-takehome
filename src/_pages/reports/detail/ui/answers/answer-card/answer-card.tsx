import type { ReportAnswer } from "@/entities/report"
import { engineNames } from "../../../config/engine-names"
import { answerAnchorId, runNumbers } from "../../../lib/answer-anchor"
import { turnThree } from "../../../lib/turn-three"
import { capitalise } from "@/shared/lib/capitalise"
import styles from "./answer-card.module.css"
import type { AnswerCardProps } from "./answer-card.types"
import { AnswerLabels } from "./answer-labels"
import { leftOutReason } from "./left-out-reason"
import { AnswerTurn } from "./answer-turn"

/**
 * The runs of one question on one engine that came out the same way, closed
 * by default: the summary names the question and model, and opening it shows
 * the first run's labels and its questions (a third on must-win answers). The other runs stay one click further
 * away. A link to any of these runs opens it (see the answer filter).
 */
export function AnswerCard({ brand, runs }: AnswerCardProps) {
  const [first, ...rest] = runs
  const { result } = first
  const leftOut = leftOutReason(result)

  return (
    <details id={answerAnchorId(result)} className={styles.card}>
      <summary className={styles.summary}>
        <h4>{result.question.text}</h4>
        <span className={styles.meta}>
          {engineNames[result.engine]}, {runNumbers(runs)}
        </span>
      </summary>
      <div className={styles.body}>
        {leftOut && <p className={styles.leftOut}>{leftOut}</p>}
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

/** One run's labels, then its questions in order, on one panel. */
function RunDetail({ brand, answer }: { brand: string; answer: ReportAnswer }) {
  const { turn1, turn2, failures, whyNotNamed } = answer
  return (
    <div className={styles.run}>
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
        {whyNotNamed && <AnswerTurn turn={3} {...turnThree(whyNotNamed)} />}
      </div>
    </div>
  )
}
