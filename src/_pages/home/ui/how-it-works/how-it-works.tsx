import { run, specsaversEyeTest } from "@/shared/config"
import styles from "./how-it-works.module.css"

const { brand } = specsaversEyeTest

const steps = [
  {
    title: "Find the searches",
    text: "DataForSEO gives real Google searches and how often each is searched a month in that city. AI groups the ones that mean the same thing. Searches that name a business are left out; lower-intent ones are kept but scored separately.",
  },
  {
    title: "Write the questions",
    text: "A person confirms the groups and picks the must-win ones. AI writes one question per group, without naming the brand. A person edits and approves them, then they’re fixed so every city gets the same questions.",
  },
  {
    title: "Ask the AI",
    text: `ChatGPT and Gemini each answer every question ${run.runsPerQuestion} times with web search, then pick one. When a must-win answer leaves ${brand} out, they’re asked why.`,
  },
  {
    title: "Read the answers",
    text: "Claude reads every answer: who was named, which links it gave and what it said about booking. The numbers are counted, and Claude Opus writes the action plan.",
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
