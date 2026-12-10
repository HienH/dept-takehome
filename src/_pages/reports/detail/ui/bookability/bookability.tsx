import { sections } from "../../config/sections"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import { bookabilityLabels } from "../../config/bookability-labels"
import styles from "./bookability.module.css"
import type { BookabilityProps } from "./bookability.types"

/**
 * Of the answers that mentioned the brand, how easy the answer made booking,
 * best first, then a note that the real apps were not checked.
 */
export function Bookability({ brand, bookability }: BookabilityProps) {
  const rows = [
    { score: 2, count: bookability.bookingPage },
    { score: 1, count: bookability.brandSite },
    { score: 0, count: bookability.noLink },
  ] as const
  const mentioned = rows.reduce((sum, row) => sum + row.count, 0)

  return (
    <Section {...sections.bookability}>
      <p>
        Of the {mentioned} answers that mentioned {brand}:
      </p>
      <DataTable caption="Could the customer book from the answer?" hideCaption>
        <thead>
          <tr>
            <th scope="col">Could the customer book?</th>
            <th scope="col">Answers</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.score}>
              <th scope="row">{bookabilityLabels[row.score]}</th>
              <td>
                <span className={styles.share}>
                  <span className={styles.count}>
                    {row.count} of {mentioned}
                  </span>
                  <span className={styles.track} aria-hidden="true">
                    <span
                      className={styles.bar}
                      style={{
                        width: `${mentioned === 0 ? 0 : (row.count / mentioned) * 100}%`,
                      }}
                    />
                  </span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </DataTable>

      <h3>In the real apps</h3>
      <p className={styles.empty}>
        The API can&apos;t show whether the assistant offers available times or
        books for the customer, and this audit didn&apos;t check the real apps.
      </p>
      <p>
        Next step: check a few answers in the real apps, by hand or with a
        browser agent.
      </p>
    </Section>
  )
}
