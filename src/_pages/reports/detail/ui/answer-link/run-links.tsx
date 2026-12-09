import { engineNames } from "../../config/engine-names"
import { answerAnchorId } from "../../lib/answer-anchor"
import styles from "./answer-links.module.css"
import type { RunLinksProps } from "./answer-links.types"

/** Short same-page links to runs of one question: "ChatGPT run 1". */
export function RunLinks({ answers }: RunLinksProps) {
  return (
    <ul className={styles.runs}>
      {answers.map(({ result, run }) => (
        <li key={result.answerId}>
          <a href={`#${answerAnchorId(result.answerId)}`}>
            {engineNames[result.engine]} run {run}
          </a>
        </li>
      ))}
    </ul>
  )
}
