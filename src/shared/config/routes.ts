import type { RunRef } from "../domain"

/**
 * A path with its query string; params left undefined are dropped, so
 * `withQuery("/a", {})` is "/a".
 */
function withQuery(
  path: string,
  params: Record<string, string | undefined> = {},
): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) query.set(key, value)
  }
  const text = query.toString()
  return text === "" ? path : `${path}?${text}`
}

/** Every link to a page goes through here. */
export const routes = {
  home: () => "/",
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
  set: (id: string) => `/audits/sets/${id}`,
  /** `city`: the city just added, at its volumes and run step. */
  /** Route 2: a new city, its search data and fresh questions. */
  newSet: () => "/audits/sets/new",
  addCity: (setId: string, params?: { city?: string }) =>
    withQuery(`/audits/sets/${setId}/cities/new`, params),
  /** `pid`: the run script just started, alive before it writes progress. */
  runScreen: (setId: string, city: string, params?: { pid?: number }) =>
    withQuery(`/audits/sets/${setId}/cities/${city}/run`, {
      pid: params?.pid?.toString(),
    }),
  /** `saved`: show that the check was just saved. */
  appCheck: (ref: RunRef, params?: { saved?: boolean }) =>
    withQuery(
      `/audits/runs/${ref.auditSlug}/${ref.city}/${ref.date}/app-check`,
      { saved: params?.saved ? "1" : undefined },
    ),
}
