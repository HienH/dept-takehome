import { loadReport } from "@/entities/report/index.server"
import { findReport } from "../../api/report-route"
import type { ReportRouteProps } from "../../api/report-route.types"
import { ReportHeader } from "../report-header"
import { SameSetReports } from "../same-set-reports"
import { Scanned } from "../scanned"
import styles from "./scan-page.module.css"

/**
 * The scan details tab: where, when and at what cost, then the other reports
 * that asked the same question set. The questions asked are on the questions tab.
 */
export async function ScanPage({ params }: ReportRouteProps) {
  const { ref } = findReport(await params)
  const report = loadReport(ref)

  return (
    <div className={styles.page}>
      <ReportHeader report={report} current="scan" />
      <section aria-labelledby="scanned-heading" className={styles.section}>
        <h2 id="scanned-heading">What was scanned</h2>
        <Scanned
          audit={report.audit}
          manifest={report.manifest}
          questionSet={report.questionSet}
          askedWhyNotNamed={report.answers.some(
            ({ whyNotNamed }) => whyNotNamed !== null,
          )}
          excluded={report.metrics.excluded}
          cost={report.metrics.cost}
        />
      </section>
      {report.questionSet && <SameSetReports reports={report.sameSetReports} />}
    </div>
  )
}
