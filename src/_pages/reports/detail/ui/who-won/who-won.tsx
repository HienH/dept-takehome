import { sections } from "../../config/sections"
import { Section } from "@/shared/ui/section"
import styles from "./who-won.module.css"
import type { Ranked, WhoWonProps } from "./who-won.types"

/**
 * The two questions of every conversation, side by side: who the AI named in
 * its answer, then who it picked when asked to choose. Each is ranked on its
 * own, with the brand in gold, so it shows at which step the brand loses.
 */
export function WhoWon({
  brand,
  exampleQuestion,
  followUpQuestion,
  total,
  named,
  picked,
}: WhoWonProps) {
  return (
    <Section {...sections.whoWon}>
      <div className={styles.steps}>
        <Step
          step="1. When asked ready-to-book questions"
          question={exampleQuestion}
          title="Who the AI mentioned"
          brand={brand}
          total={total}
          rows={named}
        />
        <Step
          step="2. When we force the AI to pick one"
          question={followUpQuestion}
          title="Who the AI picked"
          brand={brand}
          total={total}
          rows={picked}
        />
      </div>
    </Section>
  )
}

interface StepProps {
  step: string
  question: string
  title: string
  brand: string
  total: number
  rows: Ranked[]
}

function Step({ step, question, title, brand, total, rows }: StepProps) {
  const ranked = rows.toSorted((a, b) => b.count - a.count)
  return (
    <div className={styles.step}>
      <p className={styles.stepLabel}>{step}</p>
      <p className={styles.question}>&ldquo;{question}&rdquo;</p>
      <h3 className={styles.title}>{title}</h3>
      <ol className={styles.rows}>
        {ranked.map(({ name, count }) => {
          const isBrand = name === brand
          return (
            <li
              key={name}
              className={isBrand ? `${styles.row} ${styles.brand}` : styles.row}
            >
              <span className={styles.name}>
                {name}
                {isBrand && " (you)"}
              </span>
              <span className={styles.count}>
                {count} of {total}
              </span>
              <span className={styles.track} aria-hidden="true">
                <span
                  className={styles.bar}
                  style={{
                    width: `${total === 0 ? 0 : (count / total) * 100}%`,
                  }}
                />
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
