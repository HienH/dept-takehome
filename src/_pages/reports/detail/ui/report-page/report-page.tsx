import { reportTitle } from "@/entities/report"
import { loadReport } from "@/entities/report/index.server"
import { formatDate } from "@/shared/lib/format-date"
import { findReport } from "../../api/report-route"
import type { ReportRouteProps } from "../../api/report-route.types"
import { Answers } from "../answers"
import { Baseline } from "../baseline"
import { Bookability } from "../bookability"
import { Claims } from "../claims"
import { Contents } from "../contents"
import { Demand } from "../demand"
import { FullProduct } from "../full-product"
import { Headline } from "../headline"
import { HowToRead } from "../how-to-read"
import { LabelQuality } from "../label-quality"
import { PerQuestion } from "../per-question"
import { Plan } from "../plan"
import { SampleBanner } from "../sample-banner"
import { Scanned } from "../scanned"
import { WhoWon } from "../who-won"
import styles from "./report-page.module.css"

/** One saved report, sections in the order of SPEC "The report". */
export async function ReportPage({ params }: ReportRouteProps) {
  const { ref } = findReport(await params)
  const report = loadReport(ref)
  const { audit, metrics, answers } = report
  const { questions, flaggedKeywords } = report.questions

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        {report.sample && <SampleBanner />}
        <header className={styles.header}>
          <h1>{reportTitle(audit)}</h1>
          <p className={styles.date}>Run on {formatDate(ref.date)}</p>
        </header>
        <Contents />
      </div>
      <Scanned
        audit={audit}
        sample={report.sample}
        manifest={report.manifest}
        excluded={metrics.excluded}
      />
      <Headline
        audit={audit}
        headline={metrics.headline}
        perEngine={metrics.perEngine}
        excluded={metrics.excluded}
        questions={questions}
        runs={answers.map(({ result }) => result)}
      />
      <Baseline audit={audit} baseline={metrics.baseline} />
      <PerQuestion questions={questions} perQuestion={metrics.perQuestion} />
      <WhoWon brand={audit.brand} whoWonInstead={metrics.whoWonInstead} />
      <Bookability
        brand={audit.brand}
        bookability={metrics.bookability}
        appCheck={report.appCheck}
      />
      <LabelQuality
        brand={audit.brand}
        labelAgreement={metrics.labelAgreement}
        evalScore={metrics.evalScore}
        answers={answers}
      />
      <Claims answers={answers} />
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
      <Answers brand={audit.brand} answers={answers} />
      <HowToRead />
      <FullProduct />
    </div>
  )
}
