import { loadReport } from "@/entities/report/index.server"
import { routes } from "@/shared/config/routes"
import { findReport } from "../../api/report-route"
import type { ReportRouteProps } from "../../api/report-route.types"
import { parts, sections } from "../../config/sections"
import { CheckFacts } from "../check-facts"
import { MustWinHints } from "../must-win-hints"
import { Part } from "../part"
import { Plan } from "../plan"
import { ReportHeader } from "../report-header"
import { TrustedSites } from "../trusted-sites"
import styles from "./actions-page.module.css"

/**
 * The actions tab of one saved report: the ranked fixes, the AI's own hints
 * on must-win answers that left the brand out, the sites to get listed on,
 * then the facts to check on the audit tab. Evidence links go to the answers
 * on the questions tab.
 */
export async function ActionsPage({ params }: ReportRouteProps) {
  const { ref } = findReport(await params)
  const report = loadReport(ref)
  const { audit, metrics, answers } = report
  const { picked } = metrics.headline
  const answersPage = routes.reportQuestions(ref)

  return (
    <div className={styles.page}>
      <ReportHeader report={report} current="actions" />
      <Part {...parts.act}>
        <Plan plan={report.plan} answers={answers} answersPage={answersPage} />
        <MustWinHints
          brand={audit.brand}
          answers={answers}
          answersPage={answersPage}
        />
        <TrustedSites
          brand={audit.brand}
          total={picked.plain.total - picked.plain.count}
          trustedSites={metrics.trustedSites}
        />
        <CheckFacts
          brand={audit.brand}
          answers={answers}
          claimsHref={`${routes.report(ref)}#${sections.claims.id}`}
        />
      </Part>
    </div>
  )
}
