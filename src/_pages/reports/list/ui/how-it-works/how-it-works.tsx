import { Section } from "@/shared/ui/section"
import styles from "./how-it-works.module.css"

const steps = [
  {
    title: "Find the questions",
    text: "Ready-to-book searches, like “book eye test” in London, become questions for AI. The brand is never named.",
  },
  {
    title: "Ask the AI",
    text: "ChatGPT and Gemini answer each question three times with web search, then pick one.",
  },
  {
    title: "Read the answers",
    text: "Who was named and picked, could the customer book, and what to fix first.",
  },
]

/** The audit in three steps, for a reader arriving from the case study. */
export function HowItWorks() {
  return (
    <Section id="how-it-works" title="How it works" level={2}>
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
    </Section>
  )
}
