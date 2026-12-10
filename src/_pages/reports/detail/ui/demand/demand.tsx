import { sections } from "../../config/sections"
import { formatDate } from "@/shared/lib/format-date"
import { formatGbp, formatWhole } from "@/shared/lib/format-number"
import { Count } from "@/shared/ui/count"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import styles from "./demand.module.css"
import type { DemandProps } from "./demand.types"
import { LeftOutKeywords } from "./left-out-keywords"
import { MustWin } from "./must-win"

export function Demand({
  audit,
  demandAtRisk,
  weightedVolume,
  widerDemand,
  mustWinMisses,
  questions,
  keywords,
  flaggedKeywords,
  answers,
  answersPage,
}: DemandProps) {
  /** The keyword group a question came from, as people searched it. */
  const searchName = (questionId: string) => {
    const question = questions.find(({ id }) => id === questionId)
    if (!question) {
      throw new Error(`No question with id "${questionId}" in this report`)
    }
    const group = keywords.groups.find(({ id }) => id === question.groupId)
    return group?.label ?? question.text
  }
  const { total } = demandAtRisk

  return (
    <Section {...sections.demand}>
      <p>
        Searches at risk are the monthly Google searches for each question times
        the share of answers that left {audit.brand} out. The pounds are those
        searches times the cost per click: roughly what the same visits would
        cost as Google ads. Both are estimates.
      </p>
      <DataTable caption="Estimated demand at risk a month">
        <thead>
          <tr>
            <th scope="col">Search</th>
            <th scope="col">Searches a month</th>
            <th scope="col">{audit.brand} left out</th>
            <th scope="col">Searches at risk (estimate)</th>
            <th scope="col">Cost per click</th>
            <th scope="col">Pounds at risk (estimate)</th>
          </tr>
        </thead>
        <tbody>
          {demandAtRisk.perQuestion.map((row) => (
            <tr key={row.questionId}>
              <th scope="row" className={styles.search}>
                {searchName(row.questionId)}
              </th>
              <td>{formatWhole(row.volume)}</td>
              <td>
                <Count {...row.leftOut} />
              </td>
              <td>
                {row.searchesAtRisk === null
                  ? "No counted answers"
                  : formatWhole(row.searchesAtRisk)}
              </td>
              <td>{row.cpcGbp === null ? "No data" : formatGbp(row.cpcGbp)}</td>
              <td>
                {row.gbpAtRisk === null ? "Unknown" : formatGbp(row.gbpAtRisk)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td>{formatWhole(weightedVolume)}</td>
            <td>n/a</td>
            <td>{formatWhole(total.searchesAtRisk)}</td>
            <td>n/a</td>
            <td>
              {total.gbpAtRisk === null
                ? "Unknown"
                : formatGbp(total.gbpAtRisk)}
            </td>
          </tr>
        </tfoot>
      </DataTable>
      <p className={styles.note}>
        Cost per click comes from Google Ads in US dollars, converted at $1 = £
        {keywords.fx.usdToGbp} on {formatDate(keywords.fx.date)}.
        {total.gbpAtRisk === null &&
          " The pound total is unknown because a search with searches at risk has no cost per click."}
      </p>

      {widerDemand.map((row) => (
        <p key={row.questionId}>
          Wider local demand: &ldquo;{searchName(row.questionId)}&rdquo;{" "}
          {row.volume === null
            ? "has no search data."
            : `gets ${formatWhole(row.volume)} searches a month.`}{" "}
          It is shown on its own because people searching it may want more than
          {` ${audit.service}`}, so it is not in the numbers above.{" "}
          {audit.brand} was named in <Count {...row.named} /> answers and picked
          in <Count {...row.picked} />.
        </p>
      ))}

      <MustWin
        brand={audit.brand}
        questions={questions.filter((question) => question.mustWin)}
        mustWinMisses={mustWinMisses}
        demandRows={demandAtRisk.perQuestion}
        answers={answers}
        answersPage={answersPage}
      />

      <LeftOutKeywords
        leftOut={keywords.leftOut}
        flaggedKeywords={flaggedKeywords}
      />
    </Section>
  )
}
