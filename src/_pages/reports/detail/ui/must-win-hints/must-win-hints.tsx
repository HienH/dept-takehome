import type { ReportAnswer, WhyNotNamed } from "@/entities/report"
import { Section } from "@/shared/ui/section"
import { engineNames } from "../../config/engine-names"
import { sections } from "../../config/sections"
import { answerAnchorId, groupByQuestion } from "../../lib/answer-anchor"
import { AnswerText } from "../answers/answer-card/answer-text"
import { TurnFailure, TurnPrompt } from "../turn-parts"
import styles from "./must-win-hints.module.css"
import type { MustWinHintsProps } from "./must-win-hints.types"

/** An answer whose must-win follow-up was asked. */
type AskedAnswer = ReportAnswer & { whyNotNamed: WhyNotNamed }

/**
 * The replies to the must-win follow-up, asked in the same chat after the two
 * measured turns when the first answer left the brand out. A hint, not proof:
 * never labelled or counted. Nothing when the follow-up was never asked.
 */
export function MustWinHints({
  brand,
  answers,
  answersPage,
}: MustWinHintsProps) {
  const asked = answers.filter(
    (answer): answer is AskedAnswer => answer.whyNotNamed !== null,
  )
  if (asked.length === 0) return null

  return (
    <Section {...sections.mustWinHints}>
      <p>
        On must-win questions, when the first answer left {brand} out, we asked
        the AI why in the same chat, after the two measured turns. Each reply is
        a hint, not proof: the AI may invent a reason. The replies are not
        labelled or counted.
      </p>
      <ul className={styles.questions}>
        {groupByQuestion(asked).map(({ question, answers: runs }) => (
          <li key={question.id} className={styles.question}>
            <h4 className={styles.questionText}>
              &ldquo;{question.text}&rdquo;
            </h4>
            <ul className={styles.replies}>
              {runs.map((answer) => (
                <li key={answer.result.answerId} className={styles.reply}>
                  <Reply answer={answer} answersPage={answersPage} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** One run's follow-up: its reply behind a click, or why it failed. */
function Reply({
  answer,
  answersPage,
}: {
  answer: AskedAnswer
  answersPage: string
}) {
  const { result, run, whyNotNamed } = answer
  const name = `${engineNames[result.engine]}, run ${run}`

  if (whyNotNamed.kind === "failed") {
    return (
      <div className={styles.failed}>
        <p className={styles.runName}>{name}</p>
        <TurnFailure failure={whyNotNamed.failure} />
      </div>
    )
  }

  return (
    <details>
      <summary className={styles.summary}>{name}</summary>
      <div className={styles.body}>
        <TurnPrompt prompt={whyNotNamed.turn.prompt} />
        <AnswerText text={whyNotNamed.turn.text} />
        <a href={`${answersPage}#${answerAnchorId(result)}`}>
          See the measured answer
        </a>
      </div>
    </details>
  )
}
