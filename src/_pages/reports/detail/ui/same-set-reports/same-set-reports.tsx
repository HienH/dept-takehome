import { routes } from "@/shared/config/routes"
import { formatDate } from "@/shared/lib/format-date"
import { Section } from "@/shared/ui/section"
import styles from "./same-set-reports.module.css"
import type { SameSetReportsProps } from "./same-set-reports.types"

/** Links to the other reports that asked the same questions, so cities can be compared. */
export function SameSetReports({ reports }: SameSetReportsProps) {
  return (
    <Section
      id="same-set-reports"
      title="Same questions in other cities"
      level={2}
    >
      {reports.length === 0 ? (
        <p>No other city has been run with these questions yet.</p>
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
    </Section>
  )
}
