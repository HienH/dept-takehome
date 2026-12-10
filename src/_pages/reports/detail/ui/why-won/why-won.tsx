import { sections } from "../../config/sections"
import { possessive } from "../../lib/possessive"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import styles from "./why-won.module.css"
import type { WhyWonProps } from "./why-won.types"

const list = new Intl.ListFormat("en-GB", { type: "conjunction" })

/**
 * Why other businesses were picked, grouped into themes, most common first:
 * what the brand's pages need to show. Every answer is on the questions tab.
 */
export function WhyWon({
  brand,
  lost,
  reasonThemes,
  answersPage,
}: WhyWonProps) {
  return (
    <Section {...sections.whyWon}>
      <p>
        What the AI said when it picked someone other than {brand}, grouped into
        themes. The most common come first: these are what {possessive(brand)}{" "}
        pages need to show.
      </p>
      {reasonThemes.length > 0 ? (
        <DataTable caption="Reasons for picking someone else, by theme">
          <thead>
            <tr>
              <th scope="col">Theme</th>
              <th scope="col">Answers</th>
              <th scope="col">What the AI said</th>
              <th scope="col">Picked</th>
            </tr>
          </thead>
          <tbody>
            {reasonThemes.map(({ name, count, reasons, winners }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td className={styles.count}>
                  {count} of {lost}
                </td>
                <td className={styles.reasons}>{reasons.join(", ")}</td>
                <td>
                  {list.format(
                    winners.map(({ name, count }) => `${name} (${count})`),
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      ) : (
        <p>No other business was picked, so there are no reasons to compare.</p>
      )}
      <p>
        <a href={answersPage}>See every answer on the questions tab</a>
      </p>
    </Section>
  )
}
