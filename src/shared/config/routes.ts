import type { RunRef } from "../domain"

/** Every link to a page goes through here. */
export const routes = {
  reports: () => "/",
  report: (ref: RunRef) => `/reports/${ref.auditSlug}/${ref.city}/${ref.date}`,
  reportActions: (ref: RunRef) =>
    `/reports/${ref.auditSlug}/${ref.city}/${ref.date}/actions`,
  reportQuestions: (ref: RunRef) =>
    `/reports/${ref.auditSlug}/${ref.city}/${ref.date}/questions`,
  reportLimits: (ref: RunRef) =>
    `/reports/${ref.auditSlug}/${ref.city}/${ref.date}/limits`,
  reportScan: (ref: RunRef) =>
    `/reports/${ref.auditSlug}/${ref.city}/${ref.date}/scan`,
}
