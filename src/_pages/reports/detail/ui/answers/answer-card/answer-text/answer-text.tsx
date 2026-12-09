import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { allowedElements, answerTextElements } from "./answer-text-elements"
import styles from "./answer-text.module.css"
import type { AnswerTextProps } from "./answer-text.types"

/**
 * An engine's answer, rendered from its markdown. Raw HTML is skipped and
 * only plain text elements and links are kept, so an answer cannot inject
 * markup, images or scripts into the page.
 */
export function AnswerText({ text }: AnswerTextProps) {
  return (
    <div className={styles.text}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        allowedElements={allowedElements}
        unwrapDisallowed
        components={answerTextElements}
      >
        {text}
      </Markdown>
    </div>
  )
}
