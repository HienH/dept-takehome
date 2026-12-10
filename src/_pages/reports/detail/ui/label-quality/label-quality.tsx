import { sections } from "../../config/sections"
import { Count } from "@/shared/ui/count"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import { AnswerLinks } from "../answer-link"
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
        When they disagree, the answer stays out of the numbers until a person
        reads it ({handCheckNote(waiting.length, handChecked.length)}).
      </p>
      {waiting.length > 0 && (
        <AnswerLinks answers={waiting} answersPage={answersPage} />
      )}

      {evalScore ? (
        <>
          <h4>Labeller against an answer key</h4>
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
        </>
      ) : (
        <p>
          The labeller has not been scored against answers labelled by hand.
        </p>
      )}
    </Section>
  )
}

/** "none so far", "2 waiting", "1 checked by hand, none waiting". */
function handCheckNote(waiting: number, checked: number): string {
  const waitingText = waiting === 0 ? "none waiting" : `${waiting} waiting`
  if (checked === 0) return waiting === 0 ? "none so far" : waitingText
  return `${checked} checked by hand, ${waitingText}`
}
