import { loadReport } from "@/entities/report/index.server"
import { findReport } from "../../api/report-route"
import type { ReportRouteProps } from "../../api/report-route.types"
import { ReportHeader } from "../report-header"
import { Scanned } from "../scanned"
import styles from "./scan-page.module.css"

/** The scan details tab: where, when and at what cost. The questions asked are on the questions tab. */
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
          sample={report.sample}
          manifest={report.manifest}
          excluded={report.metrics.excluded}
        />
      </section>
    </div>
  )
}
