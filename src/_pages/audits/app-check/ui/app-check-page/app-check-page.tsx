import Link from "next/link"
import { notFound } from "next/navigation"
import { auditName } from "@/entities/question-set"
import { loadAppCheck, loadCities } from "@/entities/question-set/index.server"
import { listReports } from "@/entities/report/index.server"
import { routes } from "@/shared/config/routes"
import { slugify } from "@/shared/domain"
import { formatDate } from "@/shared/lib/format-date"
import { ukNow } from "@/shared/lib/uk-time"
import { searchParam } from "@/shared/lib/search-param"
import { requireLocal } from "@/shared/local"
import { PageHeader } from "@/shared/ui/page-header"
import { draftFromSaved } from "../../model/app-check-draft"
import { AppCheckForm } from "../app-check-form"
import styles from "./app-check-page.module.css"
import type { AppCheckPageProps } from "./app-check-page.types"

/**
 * The hand check of bookability levels 3 and 4 in the real apps, for one run.
 * The API cannot show them; the report reads what is saved here.
 */
export async function AppCheckPage({
  params,
  searchParams,
}: AppCheckPageProps) {
  requireLocal()
  const { audit, city, date } = await params
  const ref = { auditSlug: audit, city, date }
  const saved = loadAppCheck(ref)
  if (saved === null) notFound()
  const cityName =
    loadCities().find((each) => slugify(each.name) === city)?.name ?? city
  const hasReport = listReports().some(
    (report) =>
      report.ref.auditSlug === audit &&
      report.ref.city === city &&
      report.ref.date === date,
  )
  const justSaved = searchParam((await searchParams).saved) === "1"

  return (
    <div className={styles.page}>
      <PageHeader
        title="App check"
        lead={`${cityName}, run of ${formatDate(date)}. The API cannot show whether an assistant offers available times (level 3) or books inside the chat (level 4). Ask the same questions in the real apps, record the screen, and save what happened here. An app left as "Not checked" shows as not checked in the report.`}
        back={{ href: routes.home(), label: auditName }}
      />
      {justSaved && (
        <p role="status" className={styles.saved}>
          Saved.{" "}
          {hasReport && (
            <Link href={routes.report(ref)}>See it in the report</Link>
          )}
        </p>
      )}
      <AppCheckForm runRef={ref} saved={draftFromSaved(saved, ukNow().date)} />
    </div>
  )
}
