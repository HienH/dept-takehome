import type { Metadata } from "next"
import { listReports } from "@/entities/report/index.server"
import type { ReportParams, ReportRouteProps } from "./report-route.types"

/** Every saved report, generated at build time. */
export function generateStaticParams(): ReportParams[] {
  return listReports().map(({ ref }) => ({
    audit: ref.auditSlug,
    city: ref.city,
    date: ref.date,
  }))
}

export async function generateMetadata({
  params,
}: ReportRouteProps): Promise<Metadata> {
  const { city, date } = await params
  return { title: `Report for ${city} on ${date}` }
}
