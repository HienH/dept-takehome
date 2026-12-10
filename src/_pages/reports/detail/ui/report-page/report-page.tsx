import { loadReport } from "@/entities/report/index.server"
import { routes } from "@/shared/config/routes"
import { findReport } from "../../api/report-route"
import type { ReportRouteProps } from "../../api/report-route.types"
import { Bookability } from "../bookability"
import { Claims } from "../claims"
import { Contents } from "../contents"
import { Demand } from "../demand"
import { Headline } from "../headline"
import { MustWin } from "../must-win"
import { PerQuestion } from "../per-question"
import { ReportHeader } from "../report-header"
import { WhoWon } from "../who-won"
import { WhyWon } from "../why-won"
import styles from "./report-page.module.css"

/**
 * The audit tab of one saved report: the finding, then the questions a
 * commercial reader asks in order (see `auditQuestions`). The fixes are on
 * the actions tab, every answer on the questions tab, the limits on the limits
 * tab and the scan's facts on the scan details tab.
 */
export async function ReportPage({ params }: ReportRouteProps) {
  const { ref } = findReport(await params)
  const report = loadReport(ref)
  const { audit, metrics, answers } = report
  const { questions, flaggedKeywords } = report.questions
  const answersPage = routes.reportQuestions(ref)

  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <ReportHeader report={report} current="audit" />
        <Headline
          audit={audit}
          headline={metrics.headline}
          perEngine={metrics.perEngine}
          excluded={metrics.excluded}
          collected={metrics.collected}
          questions={questions}
          keywordGroups={report.keywords.groups}
          runs={answers.map(({ result }) => result)}
        />
        <Contents />
      </div>

      <div className={styles.questions}>
        <WhoWon
          brand={audit.brand}
          exampleQuestion={questions[0]?.text ?? ""}
          followUpQuestion={
            answers.find(({ turn2 }) => turn2)?.turn2?.prompt ?? ""
          }
          total={metrics.headline.named.plain.total}
          named={[
            { name: audit.brand, count: metrics.headline.named.plain.count },
            ...metrics.namedInstead,
          ]}
          picked={[
            { name: audit.brand, count: metrics.baseline.picked },
            ...metrics.baseline.winners,
          ]}
        />
        <WhyWon
          brand={audit.brand}
          lost={
            metrics.headline.picked.plain.total -
            metrics.headline.picked.plain.count
          }
          reasonThemes={metrics.reasonThemes}
          answersPage={answersPage}
        />
      </div>

      <PerQuestion
        audit={audit}
        questions={questions}
        runs={answers.map(({ result }) => result)}
        runsPerQuestion={report.manifest.runsPerQuestion}
        engineCount={report.manifest.engines.length}
      />
      <MustWin
        brand={audit.brand}
        questions={questions.filter((question) => question.mustWin)}
        demandRows={metrics.demandAtRisk.perQuestion}
        byEngine={metrics.mustWinByEngine}
        answersPage={answersPage}
      />
      <Bookability
        brand={audit.brand}
        bookability={metrics.bookability}
        appCheck={report.appCheck}
      />
      <Claims brand={audit.brand} answers={answers} answersPage={answersPage} />

      <Demand
        audit={audit}
        demandAtRisk={metrics.demandAtRisk}
        weightedVolume={metrics.headline.named.weighted.totalVolume}
        widerDemand={metrics.widerDemand}
        questions={questions}
        keywords={report.keywords}
        flaggedKeywords={flaggedKeywords}
        limitsPage={routes.reportLimits(ref)}
      />
    </div>
  )
}
