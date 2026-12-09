import { sections } from "../../config/sections"
import { Section } from "@/shared/ui/section"
import { AnswerLinks } from "../answer-link"
import styles from "./claims.module.css"
import type { ClaimsProps } from "./claims.types"
import { groupClaims } from "./group-claims"

const kindNames = { hours: "Hours", price: "Price", service: "Service" }

export function Claims({ answers }: ClaimsProps) {
  const claims = groupClaims(answers)

  return (
    <Section {...sections.claims}>
      <p>
        Hours, prices and services the answers stated. They are shown as the AI
        said them, not as fact: each one needs a person to check it.
      </p>
      {claims.length > 0 ? (
        <ul className={styles.list}>
          {claims.map((claim, index) => (
            <li key={`${index}-${claim.text}`} className={styles.item}>
              <q className={styles.claim}>{claim.text}</q>
              <p className={styles.source}>
                {kindNames[claim.kind]}, said in {claim.answers.length}{" "}
                {claim.answers.length === 1 ? "answer" : "answers"}:
              </p>
              <AnswerLinks answers={claim.answers} />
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
