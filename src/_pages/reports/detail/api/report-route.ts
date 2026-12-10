import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { reportTitle } from "@/entities/report"
import type { ReportSummary } from "@/entities/report"
import { listReports } from "@/entities/report/index.server"
import { formatDate } from "@/shared/lib/format-date"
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
  const { ref, audit, sample } = findReport(await params)
  const about = `How often AI assistants name ${audit.brand} in ready-to-book answers about ${audit.service} in ${audit.city}, who they pick instead, and why.`
  return {
    title: `${reportTitle(audit)}, ${formatDate(ref.date)}`,
    description: sample ? `Sample data, not a real scan. ${about}` : about,
  }
}

export async function generateActionsMetadata({
  params,
}: ReportRouteProps): Promise<Metadata> {
  const { ref, audit } = findReport(await params)
  return {
    title: `Actions, ${reportTitle(audit)}, ${formatDate(ref.date)}`,
    description: `Demand at risk and the ranked fixes for ${audit.brand} ${audit.service} answers in ${audit.city}.`,
  }
}

export async function generateQuestionsMetadata({
  params,
}: ReportRouteProps): Promise<Metadata> {
  const { ref, audit } = findReport(await params)
  return {
    title: `Questions, ${reportTitle(audit)}, ${formatDate(ref.date)}`,
    description: `Every answer behind the ${audit.brand} ${audit.service} audit in ${audit.city}, and the details the AI stated that a person should check.`,
  }
}

export async function generateLimitsMetadata({
  params,
}: ReportRouteProps): Promise<Metadata> {
  const { ref, audit } = findReport(await params)
  return {
    title: `Limits, ${reportTitle(audit)}, ${formatDate(ref.date)}`,
    description: `How far to trust the labels and numbers in the ${audit.brand} ${audit.service} audit in ${audit.city}, and what a full product would add.`,
  }
}

export async function generateScanMetadata({
  params,
}: ReportRouteProps): Promise<Metadata> {
  const { ref, audit } = findReport(await params)
  return {
    title: `Scan details, ${reportTitle(audit)}, ${formatDate(ref.date)}`,
    description: `What was asked, where, when and on which models for the ${audit.brand} ${audit.service} audit in ${audit.city}.`,
  }
}

/** The saved report these route segments name, or the not-found page. */
export function findReport({ audit, city, date }: ReportParams): ReportSummary {
  const report = listReports().find(
    ({ ref }) =>
      ref.auditSlug === audit && ref.city === city && ref.date === date,
  )
  if (!report) notFound()
  return report
}
