import { sections } from "../../config/sections"
import { Count } from "@/shared/ui/count"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import { AnswerLinks } from "../answer-link"
import styles from "./label-quality.module.css"
import type { LabelQualityProps } from "./label-quality.types"

export function LabelQuality({
  brand,
  labelAgreement,
  evalScore,
  answers,
  answersPage,
}: LabelQualityProps) {
  const waiting = answers.filter(
    ({ result }) =>
      result.kind === "excluded" && result.reason === "awaitingHandCheck",
  )
  const handChecked = answers.filter(({ handCheck }) => handCheck !== null)

  return (
    <Section {...sections.labelQuality}>
      <p>
        Two checks decide whether {brand} was named: code that matches its
        spellings, and Claude reading the answer without seeing what the code
        found. They agreed on <Count {...labelAgreement} /> labelled answers.
      </p>

      <h4>Waiting for a hand check</h4>
      <p>
        When the two checks disagree, the answer stays out of the numbers until
        a person reads it.{" "}
        {handChecked.length === 0 ? "None" : handChecked.length} checked by hand
        so far.
      </p>
      {waiting.length > 0 ? (
        <AnswerLinks answers={waiting} answersPage={answersPage} />
      ) : (
        <p className={styles.empty}>No answers are waiting.</p>
      )}

      <h4>Labeller against an answer key</h4>
      {evalScore ? (
        <DataTable caption="Labeller matches with answers labelled by hand">
          <thead>
            <tr>
              <th scope="col">Label</th>
              <th scope="col">Matches</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{brand} named</th>
              <td>
                <Count {...evalScore.brandNamed} />
              </td>
            </tr>
            <tr>
              <th scope="row">Business picked</th>
              <td>
                <Count {...evalScore.pick} />
              </td>
            </tr>
            <tr>
              <th scope="row">Bookability score</th>
              <td>
                <Count {...evalScore.bookability} />
              </td>
            </tr>
          </tbody>
        </DataTable>
      ) : (
        <p className={styles.empty}>
          No answer key yet, so the labeller has not been scored.
        </p>
      )}
    </Section>
  )
}
