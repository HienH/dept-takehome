import { sections } from "../../config/sections"
import { groupByQuestion } from "../../lib/answer-anchor"
import { Section } from "@/shared/ui/section"
import { RunLinks } from "../answer-link"
import styles from "./claims.module.css"
import type { ClaimsProps } from "./claims.types"
import { groupClaims } from "./group-claims"

const kindNames = { hours: "Hours", price: "Price", service: "Service" }

/** The hours, prices and services the answers stated, grouped by question, for a person to check. */
export function Claims({ answers }: ClaimsProps) {
  const byQuestion = groupByQuestion(answers)
    .map(({ question, answers: runs }) => ({
      question,
      claims: groupClaims(runs),
    }))
    .filter(({ claims }) => claims.length > 0)
  const total = byQuestion.reduce((sum, { claims }) => sum + claims.length, 0)

  return (
    <Section {...sections.claims}>
      <p>
        Hours, prices and services the answers stated. They are shown as the AI
        said them, not as fact: each one needs a person to check it.
      </p>
      {total > 0 ? (
        <>
          <p className={styles.count}>
            {total} {total === 1 ? "detail" : "details"} to check across{" "}
            {byQuestion.length}{" "}
            {byQuestion.length === 1 ? "question" : "questions"}.
          </p>
          {byQuestion.map(({ question, claims }) => (
            <div key={question.id} className={styles.group}>
              <h4>{question.text}</h4>
              <ul className={styles.list}>
                {claims.map((claim) => (
                  <li
                    key={`${claim.kind}:${claim.text}`}
                    className={styles.item}
                  >
                    <p>
                      <span className={styles.kind}>
                        {kindNames[claim.kind]}:
                      </span>{" "}
                      <q className={styles.claim}>{claim.text}</q>
                    </p>
                    <RunLinks answers={claim.answers} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      ) : (
        <p className={styles.empty}>
          The labeller found no hours, prices or services to check.
        </p>
      )}
    </Section>
  )
}
