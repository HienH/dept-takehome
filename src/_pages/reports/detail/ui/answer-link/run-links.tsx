import { engineNames } from "../../config/engine-names"
import {
  answerAnchorId,
  groupSameResult,
  runNumbers,
} from "../../lib/answer-anchor"
import styles from "./answer-links.module.css"
import type { RunLinksProps } from "./answer-links.types"

/**
 * Short links to runs of one question, one per answer card:
 * "ChatGPT run 1", or "Gemini runs 1, 2 and 3" when they came out the same way.
 */
export function RunLinks({ answers, answersPage = "" }: RunLinksProps) {
  return (
    <ul className={styles.runs}>
      {groupSameResult(answers).map((runs) => {
        const { result } = runs[0]
        return (
          <li key={result.answerId}>
            <a href={`${answersPage}#${answerAnchorId(result)}`}>
              {engineNames[result.engine]} {runNumbers(runs)}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
