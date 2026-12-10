import { loadReport } from "@/entities/report/index.server"
import { routes } from "@/shared/config/routes"
import { findReport } from "../../api/report-route"
import type { ReportRouteProps } from "../../api/report-route.types"
import { parts } from "../../config/sections"
import { FullProduct } from "../full-product"
import { HowToRead } from "../how-to-read"
import { LabelQuality } from "../label-quality"
import { Part } from "../part"
import { ReportHeader } from "../report-header"
import styles from "./limits-page.module.css"

/**
 * The limits tab of one saved report: how far to trust the labels, how to
 * read the numbers, and what a full product would add.
 */
export async function LimitsPage({ params }: ReportRouteProps) {
  const { ref } = findReport(await params)
  const report = loadReport(ref)
  const { audit, metrics, answers } = report

  return (
    <div className={styles.page}>
      <ReportHeader report={report} current="limits" />
      <Part {...parts.method}>
        <LabelQuality
          brand={audit.brand}
          labelAgreement={metrics.labelAgreement}
          evalScore={metrics.evalScore}
          answers={answers}
          answersPage={routes.reportQuestions(ref)}
        />
        <HowToRead />
        <FullProduct />
      </Part>
    </div>
  )
}
