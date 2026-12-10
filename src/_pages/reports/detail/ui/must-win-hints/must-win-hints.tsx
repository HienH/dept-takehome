import type { ReportAnswer, WhyNotNamed } from "@/entities/report"
import { Section } from "@/shared/ui/section"
import { engineNames } from "../../config/engine-names"
import { sections } from "../../config/sections"
import { answerAnchorId, groupByQuestion } from "../../lib/answer-anchor"
import { turnThree } from "../../lib/turn-three"
import { AnswerTurn } from "../answers/answer-card/answer-turn"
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
        the AI why in the same chat, after the two measured turns. One
        conversation is shown per question. Each reply is a hint, not proof: the
        AI may invent a reason. The replies are not labelled or counted.
      </p>
      <ul className={styles.questions}>
        {groupByQuestion(asked).map(({ question, answers: runs }) => (
          <li key={question.id} className={styles.question}>
            <h4 className={styles.questionText}>
              &ldquo;{question.text}&rdquo;
            </h4>
            <Reply answer={shownRun(runs)} answersPage={answersPage} />
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** The first run whose follow-up came back, else the first run (its failure shows). */
function shownRun(runs: AskedAnswer[]): AskedAnswer {
  const run =
    runs.find(({ whyNotNamed }) => whyNotNamed.kind === "reply") ?? runs[0]
  if (!run) throw new Error("A must-win question group has no answers")
  return run
}

/**
 * One conversation behind a click: question 2 and its reply, then question 3,
 * so the follow-up reads in the order it was asked.
 */
function Reply({
  answer,
  answersPage,
}: {
  answer: AskedAnswer
  answersPage: string
}) {
  const { result, turn2, failures, whyNotNamed } = answer
  return (
    <details>
      <summary className={styles.summary}>
        Read the conversation ({engineNames[result.engine]})
      </summary>
      <div className={styles.body}>
        <AnswerTurn
          turn={2}
          saved={turn2}
          failures={failures.filter((failure) => failure.turn === 2)}
        />
        <AnswerTurn turn={3} {...turnThree(whyNotNamed)} />
        <a href={`${answersPage}#${answerAnchorId(result)}`}>
          See the whole answer
        </a>
      </div>
    </details>
  )
}
