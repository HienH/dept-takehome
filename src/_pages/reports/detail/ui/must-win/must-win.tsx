import { engineNames } from "../../config/engine-names"
import { questionAnswersHref } from "../../lib/answer-anchor"
import styles from "./must-win.module.css"
import type { MustWinProps } from "./must-win.types"

/**
 * Must-win questions under one heading, then each question with how often it
 * left the brand out and a link to its answers on the questions tab. Nothing when there are none.
 */
export function MustWin({
  brand,
  questions,
  demandRows,
  byEngine,
  answersPage,
}: MustWinProps) {
  if (questions.length === 0) return null
  const one = questions.length === 1

  return (
    <div className={styles.mustWin}>
      <h3>
        Must win: {brand} should be in every answer to{" "}
        {one ? "this question" : "these questions"}
      </h3>
      <ul className={styles.list}>
        {questions.map((question) => {
          const leftOut = demandRows.find(
            (row) => row.questionId === question.id,
          )?.leftOut

          return (
            <li key={question.id} className={styles.item}>
              <p className={styles.question}>&ldquo;{question.text}&rdquo;</p>
              {leftOut && (
                <p>
                  Missing from {leftOut.count} of {leftOut.total} answers.
                </p>
              )}
              <p>
                {byEngine
                  .filter((row) => row.questionId === question.id)
                  .map(({ engine, leftOut: missed }) =>
                    missed.count === 0
                      ? `${engineNames[engine]} named ${brand} in all ${missed.total} of its answers.`
                      : `${engineNames[engine]} left ${brand} out of ${missed.count} of its ${missed.total} answers.`,
                  )
                  .join(" ")}
              </p>
              <a href={questionAnswersHref(answersPage, question.id)}>
                See the answers to this question
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
