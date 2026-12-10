import { engineNames } from "../../../config/engine-names"
import { answerAnchorId } from "../../../lib/answer-anchor"
import styles from "./answer-card.module.css"
import type { AnswerCardProps } from "./answer-card.types"
import { AnswerLabels } from "./answer-labels"
import { answerStatus } from "./answer-status"
import { AnswerTurn } from "./answer-turn"

/**
 * One run of one question on one engine, closed by default: the summary says
 * what happened, and opening it shows both turns and their labels. A link to
 * the answer opens it (see the answer filter).
 */
export function AnswerCard({ brand, answer }: AnswerCardProps) {
  const { result, run, turn1, turn2, failures } = answer

  return (
    <details id={answerAnchorId(result.answerId)} className={styles.card}>
      <summary className={styles.summary}>
        <h3>{result.question.text}</h3>
        <span className={styles.meta}>
          {engineNames[result.engine]}, run {run}
        </span>
        <span className={styles.status}>{answerStatus(result, brand)}</span>
      </summary>
      <div className={styles.body}>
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
      </div>
    </details>
  )
}
