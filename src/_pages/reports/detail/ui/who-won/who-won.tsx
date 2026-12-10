import { sections } from "../../config/sections"
import { shownBusinesses } from "../../config/who-won"
import { Section } from "@/shared/ui/section"
import {
  topBusinesses,
  type Others,
  type Ranked,
} from "../../lib/top-businesses"
import styles from "./who-won.module.css"
import type { WhoWonProps } from "./who-won.types"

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
          note="One answer can mention several businesses."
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
  note?: string
  brand: string
  total: number
  rows: Ranked[]
}

function Step({ step, question, title, note, brand, total, rows }: StepProps) {
  const { shown, others } = topBusinesses(rows, brand, shownBusinesses)
  return (
    <div className={styles.step}>
      <p className={styles.stepLabel}>{step}</p>
      <p className={styles.question}>&ldquo;{question}&rdquo;</p>
      <h3 className={styles.title}>{title}</h3>
      {note && <p className={styles.note}>{note}</p>}
      <ol className={styles.rows}>
        {shown.map(({ name, count }) => {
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
      {others && <p className={styles.note}>{othersLine(others)}</p>}
    </div>
  )
}

/** "+ 12 others, named 1 to 3 times each". */
function othersLine({ businesses, fewest, most }: Others): string {
  const who = businesses === 1 ? "1 other" : `${businesses} others`
  const range = fewest === most ? times(most) : `${fewest} to ${times(most)}`
  return `+ ${who}, named ${range}${businesses === 1 ? "" : " each"}`
}

function times(count: number): string {
  return count === 1 ? "once" : `${count} times`
}
