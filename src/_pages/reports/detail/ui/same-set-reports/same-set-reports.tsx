import { routes } from "@/shared/config/routes"
import { formatDate } from "@/shared/lib/format-date"
import styles from "./same-set-reports.module.css"
import type { SameSetReportsProps } from "./same-set-reports.types"

/** Links to the other reports that asked the same questions, so cities can be compared. */
export function SameSetReports({ reports }: SameSetReportsProps) {
  return (
    <section aria-labelledby="same-set-heading" className={styles.section}>
      <h2 id="same-set-heading">Other reports with this question set</h2>
      {reports.length === 0 ? (
        <p>No other report has asked this question set yet.</p>
      ) : (
        <>
          <p>These runs asked the same questions, so their numbers compare.</p>
          <ul className={styles.list}>
            {reports.map(({ ref, audit }) => (
              <li key={routes.report(ref)}>
                <a href={routes.report(ref)}>
                  {audit.city}, {formatDate(ref.date)}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
