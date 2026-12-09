import { rate } from "@/shared/domain"
import { Count } from "@/shared/ui/count"
import { AnswerLink, findAnswers } from "../../answer-link"
import styles from "./must-win.module.css"
import type { MustWinProps } from "./must-win.types"

/** Must-win questions: every answer that left the brand out, by name. */
export function MustWin({
  brand,
  questions,
  mustWinMisses,
  answers,
}: MustWinProps) {
  const misses = findAnswers(answers, mustWinMisses)

  return questions.map((question) => {
    const questionMisses = misses.filter(
      ({ result }) => result.question.id === question.id,
    )
    const counted = answers.filter(
      ({ result }) =>
        result.question.id === question.id && result.kind === "scored",
    ).length

    return (
      <div key={question.id} className={styles.mustWin}>
        <h3>Must win: {question.text}</h3>
        <p>
          {brand} should be in every answer to this question. It was left out of{" "}
          <Count {...rate(questionMisses.length, counted)} /> counted answers
          {questionMisses.length > 0 ? ":" : "."}
        </p>
        {questionMisses.length > 0 && (
          <ul className={styles.list}>
            {questionMisses.map((answer) => (
              <li key={answer.result.answerId}>
                <AnswerLink answer={answer} />
              </li>
            ))}
          </ul>
        )}
        <p className={styles.note}>
          Some people asking this are only checking whether they qualify, so not
          every one of these searches is ready to book.
        </p>
      </div>
    )
  })
}
