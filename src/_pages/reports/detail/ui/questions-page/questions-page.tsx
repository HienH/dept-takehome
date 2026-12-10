import { loadReport } from "@/entities/report/index.server"
import { findReport } from "../../api/report-route"
import type { ReportRouteProps } from "../../api/report-route.types"
import { parts } from "../../config/sections"
import { Answers } from "../answers"
import { Part } from "../part"
import { QuestionsAsked } from "../questions-asked"
import { ReportHeader } from "../report-header"
import styles from "./questions-page.module.css"

/**
 * The questions tab of one saved report: every answer, then the questions
 * asked and how much each counts. Links from the other tabs land here.
 */
export async function QuestionsPage({ params }: ReportRouteProps) {
  const { ref } = findReport(await params)
  const report = loadReport(ref)
  const { audit, answers, metrics } = report

  return (
    <div className={styles.page}>
      <ReportHeader report={report} current="questions" />
      <Part {...parts.questions}>
        <Answers brand={audit.brand} answers={answers} />
        <QuestionsAsked
          city={audit.city}
          questions={report.questions.questions}
          weightedVolume={metrics.headline.named.weighted.totalVolume}
        />
      </Part>
    </div>
  )
}
