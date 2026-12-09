import { Section } from "@/shared/ui/section"
import { AnswerLink, findAnswers } from "../answer-link"
import styles from "./plan.module.css"
import type { PlanProps } from "./plan.types"

const horizonNames = {
  quick: "Quick fix",
  medium: "Medium term",
  long: "Long term",
}

export function Plan({ plan, answers }: PlanProps) {
  if (!plan) {
    return (
      <Section id="plan" title="Action plan">
        <p className={styles.muted}>
          No action plan yet. It is drafted once the numbers are counted.
        </p>
      </Section>
    )
  }

  const fixes = plan.fixes.toSorted((a, b) => a.rank - b.rank)

  return (
    <Section id="plan" title="Action plan">
      <p>
        Drafted by {plan.model} from the counted findings only, most important
        first. Each fix links to the answers that support it.
      </p>
      <ol className={styles.fixes}>
        {fixes.map((fix) => (
          <li key={fix.rank} className={styles.fix}>
            <h3>{fix.title}</h3>
            <p className={styles.muted}>{horizonNames[fix.horizon]}</p>
            <p>{fix.detail}</p>
            <h4>Evidence</h4>
            <ul className={styles.evidence}>
              {findAnswers(answers, fix.evidence).map((answer) => (
                <li key={answer.result.answerId}>
                  <AnswerLink answer={answer} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Section>
  )
}
