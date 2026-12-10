import { bookabilityLabels } from "../../../../config/bookability-labels"
import { capitalise } from "../../../../lib/capitalise"
import styles from "./answer-labels.module.css"
import type { AnswerLabelsProps } from "./answer-labels.types"

const yesNo = (value: boolean) => (value ? "yes" : "no")

/** The labels from both checks, and the final values the numbers use. */
export function AnswerLabels({ brand, answer }: AnswerLabelsProps) {
  const { result, label, handCheck } = answer

  if (!label) return <p className={styles.missing}>Not labelled.</p>
  if (!label.result.ok) {
    return (
      <p className={styles.missing}>Labelling failed: {label.result.error}</p>
    )
  }

  const { turn1, turn2 } = label.result
  const checks = [
    `code says ${yesNo(turn1.brandNamedCode)}`,
    `Claude says ${yesNo(turn1.brandNamedAi)}`,
    ...(handCheck === null ? [] : [`hand check says ${yesNo(handCheck)}`]),
  ]
  const named =
    result.kind !== "scored" ? "Not settled" : result.named ? "Yes" : "No"
  const pick =
    turn2 === null
      ? "Not labelled"
      : turn2.pick === "none"
        ? "No one"
        : turn2.pick

  return (
    <div className={styles.labels}>
      <dl className={styles.outcomes}>
        <div>
          <dt>{brand} named</dt>
          <dd>
            <span className={styles.value}>{named}</span>
            <span className={styles.detail}>
              {capitalise(checks.join(", "))}
            </span>
          </dd>
        </div>
        <div>
          <dt>Picked when asked to choose</dt>
          <dd>
            <span className={styles.value}>{pick}</span>
          </dd>
        </div>
        <div>
          <dt>Could the customer book?</dt>
          <dd>
            <span className={styles.value}>
              {result.kind === "scored"
                ? bookabilityLabels[result.bookability]
                : "Not scored"}
            </span>
          </dd>
        </div>
      </dl>
      <dl className={styles.details}>
        <div>
          <dt>Businesses named, in order</dt>
          <dd>
            {turn1.businesses.length > 0 ? (
              <ol className={styles.items}>
                {turn1.businesses.map((business, index) => (
                  <li key={`${index}-${business}`}>{business}</li>
                ))}
              </ol>
            ) : (
              "None"
            )}
          </dd>
        </div>
        {turn2 && turn2.reasons.length > 0 && (
          <div>
            <dt>Reasons given for the pick</dt>
            <dd>
              <ul className={styles.items}>
                {turn2.reasons.map((reason, index) => (
                  <li key={`${index}-${reason}`}>{reason}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {turn1.claims.length > 0 && (
          <div>
            <dt>Claims to check</dt>
            <dd>
              <ul className={styles.items}>
                {turn1.claims.map((claim, index) => (
                  <li key={`${index}-${claim.text}`}>
                    <q>{claim.text}</q>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>
    </div>
  )
}
