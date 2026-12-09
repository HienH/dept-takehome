/** The route segments of /reports/[audit]/[city]/[date]. */
export interface ReportParams {
  audit: string
  city: string
  date: string
}

export interface ReportRouteProps {
  params: Promise<ReportParams>
}
