import { Count } from "@/shared/ui/count"
import { findAnswers } from "../../../lib/answer-anchor"
import { RunLinks } from "../../answer-link"
import styles from "./must-win.module.css"
import type { MustWinProps } from "./must-win.types"

/** Must-win questions: every answer that left the brand out, by name. */
export function MustWin({
  brand,
  questions,
  mustWinMisses,
  demandRows,
  answers,
  answersPage,
}: MustWinProps) {
  const misses = findAnswers(answers, mustWinMisses)

  return questions.map((question) => {
    const questionMisses = misses.filter(
      ({ result }) => result.question.id === question.id,
    )
    const leftOut = demandRows.find(
      (row) => row.questionId === question.id,
    )?.leftOut

    return (
      <div key={question.id} className={styles.mustWin}>
        <h4>Must win: {question.text}</h4>
        <p>
          {brand} should be in every answer to this question.{" "}
          {leftOut && (
            <>
              It was left out of <Count {...leftOut} /> counted answers
              {questionMisses.length > 0 ? ":" : "."}
            </>
          )}
        </p>
        {questionMisses.length > 0 && (
          <RunLinks answers={questionMisses} answersPage={answersPage} />
        )}
        <p className={styles.note}>
          Some people asking this are only checking whether they qualify, so not
          every one of these searches is ready to book.
        </p>
      </div>
    )
  })
}
