import { groupByQuestion } from "../../lib/answer-anchor"
import styles from "./answer-links.module.css"
import type { AnswerLinksProps } from "./answer-links.types"
import { RunLinks } from "./run-links"

/** Links to answers, grouped so each question is named once. */
export function AnswerLinks({ answers, answersPage }: AnswerLinksProps) {
  return (
    <ul className={styles.groups}>
      {groupByQuestion(answers).map(({ question, answers: runs }) => (
        <li key={question.id} className={styles.group}>
          <span className={styles.question}>{question.text}</span>
          <RunLinks answers={runs} answersPage={answersPage} />
        </li>
      ))}
    </ul>
  )
}
