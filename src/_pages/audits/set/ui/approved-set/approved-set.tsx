import { Section } from "@/shared/ui/section"
import { GroupCard } from "../group-card"
import { LeftOut } from "../left-out"
import type { StepProps } from "../step.types"
import styles from "./approved-set.module.css"

/** An approved set, read-only: every city runs exactly these questions. */
export function ApprovedSet({ cards, own, leftOut }: StepProps) {
  return (
    <>
      <Section id="questions" title="Questions" level={2}>
        <ul className={styles.cards}>
          {cards.map((card) => (
            <GroupCard
              key={card.groupId}
              title={card.title}
              facts={card.facts}
              searches={card.searches}
              mustWin={
                card.mustWin && (
                  <strong className={styles.mustWin}>Must win</strong>
                )
              }
            >
              <p className={styles.question}>{card.question}</p>
            </GroupCard>
          ))}
        </ul>
        <LeftOut searches={leftOut} />
        {own.length > 0 && (
          <section aria-labelledby="own-heading" className={styles.own}>
            <h3 id="own-heading" className={styles.ownTitle}>
              Your own questions
            </h3>
            <p className={styles.hint}>
              No search data behind them, so they count in the plain numbers
              only.
            </p>
            <ol className={styles.ownList}>
              {own.map((question) => (
                <li key={question.id} className={styles.question}>
                  {question.text}
                </li>
              ))}
            </ol>
          </section>
        )}
      </Section>
    </>
  )
}
