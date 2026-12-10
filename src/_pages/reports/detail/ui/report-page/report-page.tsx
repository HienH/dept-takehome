import { loadReport } from "@/entities/report/index.server"
import { findReport } from "../../api/report-route"
import type { ReportRouteProps } from "../../api/report-route.types"
import { parts } from "../../config/sections"
import { Answers } from "../answers"
import { Bookability } from "../bookability"
import { Claims } from "../claims"
import { Contents } from "../contents"
import { FullProduct } from "../full-product"
import { Headline } from "../headline"
import { HowToRead } from "../how-to-read"
import { LabelQuality } from "../label-quality"
import { Part } from "../part"
import { PerQuestion } from "../per-question"
import { ReportHeader } from "../report-header"
import { WhoWon } from "../who-won"
import styles from "./report-page.module.css"

/**
 * The audit tab of one saved report: the finding first, then why customers
 * go elsewhere, the evidence, and its limits. The fixes are on the actions
 * tab and the scan's facts on the scan details tab.
 */
export async function ReportPage({ params }: ReportRouteProps) {
  const { ref } = findReport(await params)
  const report = loadReport(ref)
  const { audit, metrics, answers } = report
  const { questions } = report.questions
  const { why, evidence, method } = parts

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <ReportHeader report={report} current="audit" />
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
