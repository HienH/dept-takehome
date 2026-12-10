import type { RunRef } from "../domain"

/** Every link to a page goes through here. */
export const routes = {
  reports: () => "/",
  report: (ref: RunRef) => `/reports/${ref.auditSlug}/${ref.city}/${ref.date}`,
  reportScan: (ref: RunRef) =>
    `/reports/${ref.auditSlug}/${ref.city}/${ref.date}/scan`,
}
