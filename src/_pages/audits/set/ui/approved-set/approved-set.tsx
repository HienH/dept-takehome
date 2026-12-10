import { formatDayOf } from "@/shared/lib/format-date"
import { Panel } from "@/shared/ui/panel"
import { Section } from "@/shared/ui/section"
import { copyAsNewSetAction } from "../../api/set-actions"
import { CopySet } from "../copy-set"
import { GroupCard } from "../group-card"
import { LeftOut } from "../left-out"
import type { StepProps } from "../step.types"
import styles from "./approved-set.module.css"

/** An approved set, read-only, with its approval and the way to change it. */
export function ApprovedSet({ set, cards, own, leftOut }: StepProps) {
  const approval = set.approval
  return (
    <>
      {approval && (
        <Panel>
          <dl className={styles.facts}>
            <dt>Approved</dt>
            <dd>{formatDayOf(approval.approvedAt)}</dd>
            <dt>Changes</dt>
            <dd>{approval.changeNote ?? "The first set"}</dd>
            {approval.operatorNote && (
              <>
                <dt>Note</dt>
                <dd>{approval.operatorNote}</dd>
              </>
            )}
          </dl>
        </Panel>
      )}
      <Section id="questions" title="Questions" level={2}>
        <ul className={styles.cards}>
          {cards.map((card) => (
            <GroupCard
              key={card.groupId}
              title={card.title}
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
      <CopySet action={copyAsNewSetAction.bind(null, set.id)} />
    </>
  )
}
