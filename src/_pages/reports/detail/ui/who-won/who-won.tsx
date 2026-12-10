import { sections } from "../../config/sections"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import styles from "./who-won.module.css"
import type { WhoWonProps } from "./who-won.types"

/** Who the AI picked when it did not pick the brand, the reasons it gave and the sites it cited. */
export function WhoWon({ brand, whoWonInstead }: WhoWonProps) {
  return (
    <Section {...sections.whoWon}>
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
