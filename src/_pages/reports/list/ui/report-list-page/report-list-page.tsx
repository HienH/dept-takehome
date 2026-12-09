import { listReports } from "@/entities/report/index.server"
import { routes } from "@/shared/config/routes"
import { Panel } from "@/shared/ui/panel"
import { ReportCard } from "../report-card"
import { ReportFilter } from "../report-filter"
import styles from "./report-list-page.module.css"

/** Every saved report, newest first, read from data/audits at build time. */
export function ReportListPage() {
  const reports = listReports()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Saved reports</h1>
        <p>
          Each report is one scan: how often AI assistants name a brand to
          people ready to book, who they pick instead, and why.
        </p>
      </header>
      {reports.length > 0 ? (
        <ReportFilter
          entries={reports.map((report) => ({
            key: routes.report(report.ref),
            audit: report.audit,
            card: <ReportCard report={report} />,
          }))}
        />
      ) : (
        <Panel>
          <div className={styles.empty}>
            <h2>No saved reports yet</h2>
            <p>
              Run <code>npm run sample</code> to build the sample report, or run
              a real scan with the step 1 commands in the README. Then build the
              site again with <code>npm run build</code>.
            </p>
          </div>
        </Panel>
      )}
    </div>
  )
}
