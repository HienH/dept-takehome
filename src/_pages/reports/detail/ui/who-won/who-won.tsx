import { sections } from "../../config/sections"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import styles from "./who-won.module.css"
import type { WhoWonProps } from "./who-won.types"

const list = new Intl.ListFormat("en-GB", { type: "conjunction" })

/**
 * The baseline line ("8 of 46 answers picked Clearsight; Harbour Vision won
 * 11"), then who the AI picked instead, the reasons it gave and the sites it cited.
 */
export function WhoWon({ brand, baseline, whoWonInstead }: WhoWonProps) {
  const { picked, total, winners } = baseline
  const competitors =
    winners.length === 0
      ? "no other business was picked"
      : list.format(winners.map(({ name, count }) => `${name} won ${count}`))

  return (
    <Section {...sections.whoWon}>
      <p className={styles.baseline}>
        {picked} of {total} answers picked {brand}; {competitors}.
      </p>
      {whoWonInstead.length === 0 ? (
        <p>
          No other business was picked in a counted answer. Every pick was{" "}
          {brand} or no one.
        </p>
      ) : (
        <DataTable caption="Picked instead, most wins first">
          <thead>
            <tr>
              <th scope="col">Business</th>
              <th scope="col">Wins</th>
              <th scope="col">Reasons given</th>
              <th scope="col">Sites cited</th>
            </tr>
          </thead>
          <tbody>
            {whoWonInstead.map(({ name, count, reasons, domains }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{count}</td>
                <td>
                  <ul className={styles.reasons}>
                    {reasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </td>
                <td>
                  <ul className={styles.domains}>
                    {domains.map((domain) => (
                      <li key={domain}>{domain}</li>
                    ))}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </Section>
  )
}
