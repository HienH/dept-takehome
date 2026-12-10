import { loadReport } from "@/entities/report/index.server"
import { routes } from "@/shared/config/routes"
import { findReport } from "../../api/report-route"
import type { ReportRouteProps } from "../../api/report-route.types"
import { parts } from "../../config/sections"
import { Demand } from "../demand"
import { Part } from "../part"
import { Plan } from "../plan"
import { ReportHeader } from "../report-header"
import styles from "./actions-page.module.css"

/**
 * The actions tab of one saved report: the demand at risk, then the ranked
 * fixes. Evidence links go to the answers on the audit tab.
 */
export async function ActionsPage({ params }: ReportRouteProps) {
  const { ref } = findReport(await params)
  const report = loadReport(ref)
  const { audit, metrics, answers } = report
  const { questions, flaggedKeywords } = report.questions
  const answersPage = routes.report(ref)

  return (
    <div className={styles.page}>
      <ReportHeader report={report} current="actions" />
      <Part {...parts.act}>
        <Demand
          audit={audit}
          demandAtRisk={metrics.demandAtRisk}
          weightedVolume={metrics.headline.named.weighted.totalVolume}
          widerDemand={metrics.widerDemand}
          mustWinMisses={metrics.mustWinMisses}
          questions={questions}
          keywords={report.keywords}
          flaggedKeywords={flaggedKeywords}
          answers={answers}
          answersPage={answersPage}
        />
        <Plan plan={report.plan} answers={answers} answersPage={answersPage} />
      </Part>
    </div>
  )
}
