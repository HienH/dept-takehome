import { reportTitle } from "@/entities/report"
import type { ReportData } from "@/entities/report"
import { routes } from "@/shared/config/routes"
import { formatDate } from "@/shared/lib/format-date"
import { engineNames } from "../../config/engine-names"
import { SampleBanner } from "../sample-banner"
import styles from "./report-header.module.css"
import type { ReportHeaderProps } from "./report-header.types"

const list = new Intl.ListFormat("en-GB", { type: "conjunction" })

/** The sample banner, title, one-line scan summary and the tabs, on every tab of a report's pages. */
export function ReportHeader({ report, current }: ReportHeaderProps) {
  const tabs = [
    { key: "audit", label: "Audit", href: routes.report(report.ref) },
    {
      key: "actions",
      label: "Actions",
      href: routes.reportActions(report.ref),
    },
    { key: "scan", label: "Scan details", href: routes.reportScan(report.ref) },
  ] as const

  return (
    <div className={styles.intro}>
      {report.sample && <SampleBanner />}
      <header className={styles.header}>
        <h1>{reportTitle(report.audit)}</h1>
        <p className={styles.summary}>{scanSummary(report)}</p>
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

/** "Run on 9 December 2026. ChatGPT and Gemini asked 9 questions, 3 times each." */
function scanSummary({ ref, manifest }: ReportData): string {
  const { engines, questionCount, runsPerQuestion } = manifest
  const models = list.format(engines.map(({ engine }) => engineNames[engine]))
  return `Run on ${formatDate(ref.date)}. ${models} asked ${questionCount} questions, ${runsPerQuestion} times each.`
}
