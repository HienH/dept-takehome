import { reportTitle } from "@/entities/report"
import type { ReportData } from "@/entities/report"
import { routes } from "@/shared/config/routes"
import { isLocalAudits } from "@/shared/local"
import { ButtonLink } from "@/shared/ui/button"
import { engineNames } from "../../config/engine-names"
import { SampleBanner } from "../sample-banner"
import styles from "./report-header.module.css"
import type { ReportHeaderProps } from "./report-header.types"

const list = new Intl.ListFormat("en-GB", { type: "conjunction" })

/**
 * The sample banner, title, one-line scan summary and the tabs, on every tab
 * of a report's pages. Locally, "View questions" opens the question set the
 * run asked; the hosted site has no set pages.
 */
export function ReportHeader({ report, current }: ReportHeaderProps) {
  const tabs = [
    { key: "audit", label: "Audit", href: routes.report(report.ref) },
    {
      key: "actions",
      label: "Actions",
      href: routes.reportActions(report.ref),
    },
    {
      key: "questions",
      label: "Questions",
      href: routes.reportQuestions(report.ref),
    },
    { key: "limits", label: "Limits", href: routes.reportLimits(report.ref) },
    { key: "scan", label: "Scan details", href: routes.reportScan(report.ref) },
  ] as const

  return (
    <div className={styles.intro}>
      {report.sample && <SampleBanner />}
      <header className={styles.header}>
        <h1>{reportTitle(report.audit)}</h1>
        <p className={styles.summary}>{scanSummary(report)}</p>
        {report.questionSet && isLocalAudits() && (
          <p>
            <ButtonLink href={routes.set(report.questionSet.id)}>
              View questions
            </ButtonLink>
          </p>
        )}
      </header>
      <nav aria-label="Report views">
        <ul className={styles.tabs}>
          {tabs.map(({ key, label, href }) => (
            <li key={key}>
              <a
                href={href}
                className={styles.tab}
                aria-current={key === current ? "page" : undefined}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

/**
 * "ChatGPT and Gemini asked 9 questions, 3 times each.", then the question
 * set when the run asked one: "Set used: Questions approved 10 Dec 2026."
 * The date is on the scan details tab.
 */
function scanSummary({ manifest, questionSet }: ReportData): string {
  const { engines, questionCount, runsPerQuestion } = manifest
  const models = list.format(engines.map(({ engine }) => engineNames[engine]))
  const asked = `${models} asked ${questionCount} questions, ${runsPerQuestion} times each.`
  return questionSet ? `${asked} Set used: ${questionSet.name}.` : asked
}
