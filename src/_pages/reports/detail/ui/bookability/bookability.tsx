import { sections } from "../../config/sections"
import { formatDate } from "@/shared/lib/format-date"
import { DataTable } from "@/shared/ui/data-table"
import { Section } from "@/shared/ui/section"
import { bookabilityLabels } from "../../config/bookability-labels"
import styles from "./bookability.module.css"
import type { BookabilityProps } from "./bookability.types"

/**
 * Of the answers that mentioned the brand, how easy the answer made booking,
 * best first, then what the real apps showed when checked by hand.
 */
export function Bookability({
  brand,
  bookability,
  appCheck,
}: BookabilityProps) {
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
      {appCheck && appCheck.length > 0 ? (
        <>
          <p>
            The API can&apos;t show whether the assistant offers available times
            or books for the customer, so we checked these by hand in the real
            apps.
          </p>
          <DataTable caption="Checked by hand in the real apps" hideCaption>
            <thead>
              <tr>
                <th scope="col">In the app</th>
                {appCheck.map((check) => (
                  <th key={check.app} scope="col">
                    {check.app}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Shows available times</th>
                {appCheck.map((check) => (
                  <td key={check.app}>{yesNo(check.level3)}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Books inside the assistant</th>
                {appCheck.map((check) => (
                  <td key={check.app}>{yesNo(check.level4)}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Checked</th>
                {appCheck.map((check) => (
                  <td key={check.app}>
                    <a href={check.recordingUrl}>
                      {formatDate(check.date)}, watch the recording
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </DataTable>
        </>
      ) : (
        <>
          <p className={styles.empty}>
            The API can&apos;t show whether the assistant offers available times
            or books for the customer, and this audit didn&apos;t check the real
            apps.
          </p>
          <p>
            Next step: check a few answers in the real apps, by hand or with a
            browser agent.
          </p>
        </>
      )}
    </Section>
  )
}

/** A tick or cross with the word, so the mark is not the only signal. */
function yesNo(result: "pass" | "fail"): string {
  return result === "pass" ? "\u2713 Yes" : "\u2717 No"
}
