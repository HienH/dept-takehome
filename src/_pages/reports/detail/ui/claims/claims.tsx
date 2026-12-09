import { Section } from "@/shared/ui/section"
import { AnswerLink } from "../answer-link"
import styles from "./claims.module.css"
import type { ClaimsProps } from "./claims.types"
import { groupClaims } from "./group-claims"

const kindNames = { hours: "Hours", price: "Price", service: "Service" }

export function Claims({ answers }: ClaimsProps) {
  const claims = groupClaims(answers)

  return (
    <Section id="claims" title="What the AI may have got wrong">
      <p>
        Hours, prices and services the answers stated. They are shown as the AI
        said them, not as fact: each one needs a person to check it.
      </p>
      {claims.length > 0 ? (
        <ul className={styles.list}>
          {claims.map((claim) => (
            <li key={`${claim.kind}:${claim.text}`} className={styles.item}>
              <q className={styles.claim}>{claim.text}</q>
              <p className={styles.source}>
                {kindNames[claim.kind]}, said in {claim.answers.length}{" "}
                {claim.answers.length === 1 ? "answer" : "answers"}:
              </p>
              <ul className={styles.answers}>
                {claim.answers.map((answer) => (
                  <li key={answer.result.answerId}>
                    <AnswerLink answer={answer} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>
          The labeller found no hours, prices or services to check.
        </p>
      )}
    </Section>
  )
}
