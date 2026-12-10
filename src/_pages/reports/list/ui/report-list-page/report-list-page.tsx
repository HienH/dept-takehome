import { listReports } from "@/entities/report/index.server"
import { routes } from "@/shared/config/routes"
import { Panel } from "@/shared/ui/panel"
import { Section } from "@/shared/ui/section"
import { HowItWorks } from "../how-it-works"
import { ReportCard } from "../report-card"
import { ReportFilter } from "../report-filter"
import styles from "./report-list-page.module.css"

/**
 * The home page: what the audit does in three steps, then every saved
 * report, newest first, read from data/audits at build time, filterable by
 * question set.
 */
export function ReportListPage() {
  const reports = listReports()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        {/* Non-breaking hyphens keep "ready-to-book" on one line. */}
        <h1 className={styles.title}>
          {"Where AI sends your ready\u2011to\u2011book customers, and why"}
        </h1>
        <p className={styles.lead}>
          For one brand, service and city: who AI assistants recommend to people
          ready to book, and what to fix.
        </p>
      </header>
      <HowItWorks />
      <Section id="saved-reports" title="Saved reports" level={2}>
        {reports.length > 0 ? (
          <ReportFilter
            entries={reports.map((report) => ({
              key: routes.report(report.ref),
              questionSet: report.questionSet && {
                id: report.questionSet.id,
                name: report.questionSet.name,
              },
              card: <ReportCard report={report} />,
            }))}
          />
        ) : (
          <Panel>
            <div className={styles.empty}>
              <h3>No saved reports yet</h3>
              <p>
                Run <code>npm run sample</code> to build the sample report, or
                run a real scan with the step 1 commands in the README. Then
                build the site again with <code>npm run build</code>.
              </p>
            </div>
          </Panel>
        )}
      </Section>
    </div>
  )
}
