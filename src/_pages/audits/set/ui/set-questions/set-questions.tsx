import styles from "./set-questions.module.css"
import type { SetQuestionsProps } from "./set-questions.types"

/** An approved set's questions, read-only, each with the group it asks about. */
export function SetQuestions({ set }: SetQuestionsProps) {
  const labels = new Map(set.groups.map((group) => [group.id, group]))
  return (
    <ol className={styles.list}>
      {set.questions.map((question) => {
        const group =
          question.groupId === null ? undefined : labels.get(question.groupId)
        return (
          <li key={question.id} className={styles.question}>
            <p className={styles.text}>{question.text}</p>
            <p className={styles.about}>
              {group
                ? `${group.label}${group.mustWin ? ", must win" : ""}`
                : "Written by us, no search volume"}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
