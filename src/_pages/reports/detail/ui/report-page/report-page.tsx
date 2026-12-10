import { loadReport } from "@/entities/report/index.server"
import { findReport } from "../../api/report-route"
import type { ReportRouteProps } from "../../api/report-route.types"
import { parts } from "../../config/sections"
import { Answers } from "../answers"
import { Bookability } from "../bookability"
import { Claims } from "../claims"
import { Contents } from "../contents"
import { Demand } from "../demand"
import { FullProduct } from "../full-product"
import { Headline } from "../headline"
import { HowToRead } from "../how-to-read"
import { LabelQuality } from "../label-quality"
import { Part } from "../part"
import { PerQuestion } from "../per-question"
import { Plan } from "../plan"
import { ReportHeader } from "../report-header"
import { WhoWon } from "../who-won"
import styles from "./report-page.module.css"

/**
 * One saved report: the finding first, then four parts (see `parts`): why
 * customers go elsewhere, what to fix, the evidence, and its limits. The scan's
 * facts are on the scan details tab.
 */
export async function ReportPage({ params }: ReportRouteProps) {
  const { ref } = findReport(await params)
  const report = loadReport(ref)
  const { audit, metrics, answers } = report
  const { questions, flaggedKeywords } = report.questions
  const [why, act, evidence, method] = parts

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <ReportHeader report={report} current="report" />
        <Headline
          audit={audit}
          headline={metrics.headline}
          perEngine={metrics.perEngine}
          excluded={metrics.excluded}
          questions={questions}
          runs={answers.map(({ result }) => result)}
        />
        <Contents />
      </div>

      <Part {...why}>
        <WhoWon
          brand={audit.brand}
          baseline={metrics.baseline}
          whoWonInstead={metrics.whoWonInstead}
        />
        <PerQuestion questions={questions} perQuestion={metrics.perQuestion} />
        <Bookability
          brand={audit.brand}
          bookability={metrics.bookability}
          appCheck={report.appCheck}
        />
      </Part>

      <Part {...act}>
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
        />
        <Plan plan={report.plan} answers={answers} />
      </Part>

      <Part {...evidence}>
        <Claims answers={answers} />
        <Answers brand={audit.brand} answers={answers} />
      </Part>

      <Part {...method}>
        <LabelQuality
          brand={audit.brand}
          labelAgreement={metrics.labelAgreement}
          evalScore={metrics.evalScore}
          answers={answers}
        />
        <HowToRead />
        <FullProduct />
      </Part>
    </div>
  )
}
