import type { ReactNode } from "react"
import type { Components } from "react-markdown"
import { DataTable } from "@/shared/ui/data-table"
import styles from "./answer-text.module.css"

/** A heading inside an answer must not join the page's heading outline. */
function Heading({ children }: { children?: ReactNode }) {
  return <p className={styles.heading}>{children}</p>
}

/** How markdown elements in an engine's answer render on the page. */
export const answerTextElements: Components = {
  a: ({ href, children }) => (
    <a href={href} rel="noopener noreferrer nofollow">
      {children}
    </a>
  ),
  h1: Heading,
  h2: Heading,
  h3: Heading,
  h4: Heading,
  h5: Heading,
  h6: Heading,
  table: ({ children }) => (
    <DataTable caption="Table in the answer">{children}</DataTable>
  ),
}

/** Everything else (images, raw HTML) is dropped and its text kept. */
export const allowedElements = [
  ...Object.keys(answerTextElements),
  "p",
  "strong",
  "em",
  "del",
  "ul",
  "ol",
  "li",
  "code",
  "pre",
  "blockquote",
  "br",
  "hr",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
]
