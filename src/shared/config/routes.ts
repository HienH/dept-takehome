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
  // The local screens (LOCAL_AUDITS=1 only).
  audits: () => "/audits",
  set: (id: string) => `/audits/sets/${id}`,
  newSet: () => "/audits/sets/new",
  addCity: (setId: string) => `/audits/sets/${setId}/cities/new`,
  runScreen: (setId: string, city: string) =>
    `/audits/sets/${setId}/cities/${city}/run`,
  appCheck: (ref: RunRef) =>
    `/audits/runs/${ref.auditSlug}/${ref.city}/${ref.date}/app-check`,
}
