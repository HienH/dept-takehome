import { engineNames } from "../../../config/engine-names"
import { answerAnchorId } from "../../../lib/answer-anchor"
import styles from "./answer-card.module.css"
import type { AnswerCardProps } from "./answer-card.types"
import { AnswerLabels } from "./answer-labels"
import { answerStatus } from "./answer-status"
import { AnswerTurn } from "./answer-turn"

/** One run of one question on one engine: both turns and their labels. */
export function AnswerCard({ brand, answer }: AnswerCardProps) {
  const { result, run, turn1, turn2, failures } = answer
  const anchorId = answerAnchorId(result.answerId)

  return (
    <article
      id={anchorId}
      aria-labelledby={`${anchorId}-title`}
      className={styles.card}
    >
      <header className={styles.header}>
        <h3 id={`${anchorId}-title`}>{result.question.text}</h3>
        <p className={styles.meta}>
          {engineNames[result.engine]}, run {run}
        </p>
        <p className={styles.status}>{answerStatus(result)}</p>
      </header>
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
    </article>
  )
}
