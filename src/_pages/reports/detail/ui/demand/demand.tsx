import { sections } from "../../config/sections"
import {
  formatAbout,
  formatAboutGbp,
  formatGbp,
  formatWhole,
} from "@/shared/lib/format-number"
import { Count } from "@/shared/ui/count"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import { searchName } from "../../lib/search-name"
import styles from "./demand.module.css"
import type { DemandProps } from "./demand.types"
import { LeftOutKeywords } from "./left-out-keywords"
import { LostRevenue } from "./lost-revenue"

export function Demand({
  audit,
  demandAtRisk,
  weightedVolume,
  widerDemand,
  questions,
  keywords,
  flaggedKeywords,
  limitsPage,
}: DemandProps) {
  /** The search a question came from, by question id. */
  const searchNameOf = (questionId: string) => {
    const question = questions.find(({ id }) => id === questionId)
    if (!question) {
      throw new Error(`No question with id "${questionId}" in this report`)
    }
    return searchName(question, keywords.groups)
  }
  const { total } = demandAtRisk

  return (
    <Section {...sections.demand}>
      <p className={styles.lead}>
        About {formatAbout(total.searchesAtRisk)} searches a month go to AI
        answers that leave {audit.brand} out.
        {total.gbpAtRisk !== null &&
          ` If every one of those searches were bought as a Google ad click, it would cost about ${formatAboutGbp(total.gbpAtRisk)} a month.`}
      </p>
      <p className={styles.note}>
        Both are estimates: Google searches stand in for what people ask AI, and
        each question was asked only a few times.{" "}
        <a href={`${limitsPage}#how-to-read`}>How to read these numbers</a>
      </p>
      <LostRevenue searchesAtRisk={total.searchesAtRisk} />
      <h3>Estimated cost of search demand per month</h3>
      <DataTable caption="Missed searches and ad cost, by search" hideCaption>
        <thead>
          <tr>
            <th scope="col">Search</th>
            <th scope="col">Searches a month</th>
            <th scope="col">Answers that didn&apos;t mention {audit.brand}</th>
            <th scope="col">
              Missed searches<sup>1</sup>
            </th>
            <th scope="col">
              Cost per click<sup>2</sup>
            </th>
            <th scope="col">
              Ad cost<sup>3</sup>
            </th>
          </tr>
        </thead>
        <tbody>
          {[...demandAtRisk.perQuestion, ...widerDemand].map((row) => (
            <tr key={row.questionId}>
              <th scope="row" className={styles.search}>
                {searchNameOf(row.questionId)}
                {widerDemand.includes(row) && "*"}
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
      {widerDemand.length > 0 && (
        <p className={styles.note}>
          *Lower booking intent, not included in the total or the headline
          score.
        </p>
      )}
      <ol className={styles.notes}>
        <li>
          <strong>Missed searches:</strong> roughly how many people a month
          search this and get an AI answer that doesn&apos;t mention{" "}
          {audit.brand}. Worked out as searches a month × the share of answers
          that didn&apos;t mention it.
        </li>
        <li>
          <strong>Cost per click:</strong> what an advertiser pays Google each
          time someone clicks their ad for this search.
        </li>
        <li>
          <strong>Ad cost:</strong> roughly what it would cost to reach those
          same people with Google ads instead. Worked out as missed searches ×
          cost per click.
          {total.gbpAtRisk === null &&
            " The total is unknown because a search with missed searches has no cost per click."}
        </li>
      </ol>

      <LeftOutKeywords
        leftOut={keywords.leftOut}
        flaggedKeywords={flaggedKeywords}
      />
    </Section>
  )
}
