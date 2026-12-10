import type { RunRef } from "../domain"

/** Every link to a page goes through here. */
export const routes = {
  reports: () => "/",
  report: (ref: RunRef) => `/reports/${ref.auditSlug}/${ref.city}/${ref.date}`,
  reportActions: (ref: RunRef) =>
    `/reports/${ref.auditSlug}/${ref.city}/${ref.date}/actions`,
  reportScan: (ref: RunRef) =>
    `/reports/${ref.auditSlug}/${ref.city}/${ref.date}/scan`,
}
