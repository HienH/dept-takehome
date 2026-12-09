import type { ReportRouteProps } from "../../api/report-route.types"

export async function ReportPage({ params }: ReportRouteProps) {
  const { audit, city, date } = await params
  return (
    <h1>
      Report: {audit}, {city}, {date}
    </h1>
  )
}
