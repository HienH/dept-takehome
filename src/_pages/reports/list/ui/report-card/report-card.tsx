import Link from "next/link"
import { reportTitle } from "@/entities/report"
import { routes } from "@/shared/config/routes"
import { formatDate } from "@/shared/lib/format-date"
import styles from "./report-card.module.css"
import type { ReportCardProps } from "./report-card.types"

/** One saved report: what was scanned, when, and whether it is sample data. */
export function ReportCard({ report }: ReportCardProps) {
  const { ref, audit, sample } = report
  return (
    <article className={styles.card}>
      <h2 className={styles.title}>
        <Link href={routes.report(ref)}>{reportTitle(audit)}</Link>
      </h2>
      <p className={styles.meta}>
        <span>{formatDate(ref.date)}</span>
        {sample ? (
          <span className={styles.sample}>Sample data</span>
        ) : (
          <span>Real scan</span>
        )}
      </p>
    </article>
  )
}
