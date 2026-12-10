import { run } from "@/shared/config"
import styles from "./how-it-works.module.css"

const steps = [
  {
    title: "Find the searches",
    text: "We start from real Google searches by people ready to book, like “book eye test”, and how often each is searched a month in that city. Similar searches are grouped together.",
  },
  {
    title: "Write the questions",
    text: "AI turns each group into one question a customer might ask, without naming the brand. A person checks and approves them. After that they’re fixed, so every city gets the same questions.",
  },
  {
    title: "Ask the AI",
    text: `ChatGPT and Gemini each answer every question ${run.runsPerQuestion} times with web search. Then we ask them to pick one.`,
  },
  {
    title: "Read the answers",
    text: "Who was mentioned and picked, whether the customer could book, and what to fix first.",
  },
]

/**
 * The audit in four steps, for a reader arriving from the case study.
 * Closed by default; the heading stays in the summary so the page outline
 * keeps it.
 */
export function HowItWorks() {
  return (
    <details id="how-it-works" className={styles.disclosure}>
      <summary className={styles.summary}>
        <h2 className={styles.heading}>How it works</h2>
      </summary>
      <ol className={styles.steps}>
        {steps.map(({ title, text }, index) => (
          <li key={title} className={styles.step}>
            <span className={styles.number} aria-hidden="true">
              {index + 1}
            </span>
            <h3 className={styles.title}>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </details>
  )
}
