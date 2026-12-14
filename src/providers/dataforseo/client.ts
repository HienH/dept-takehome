import { AccountRefused } from "../../shared/domain"
import { statusMessageOf } from "./response"

const API = "https://api.dataforseo.com/v3/"
const UNAUTHORIZED = 401
const PAYMENT_REQUIRED = 402

export interface DataForSeoCreds {
  login: string
  password: string
}

/**
 * One DataForSEO request with Basic auth: a POST when there is a body, else a
 * GET. Returns the raw JSON body; an HTTP error throws with DataForSEO's own
 * status message when the body has one.
 */
export async function requestDataForSeo(
  creds: DataForSeoCreds,
  path: string,
  body?: unknown,
): Promise<unknown> {
  const auth = Buffer.from(`${creds.login}:${creds.password}`).toString(
    "base64",
  )
  const res = await fetch(`${API}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (res.status === UNAUTHORIZED) {
    throw AccountRefused.keyFailed(
      "DataForSEO",
      "DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD",
    )
  }
  if (res.status === PAYMENT_REQUIRED) {
    throw AccountRefused.outOfCredit("DataForSEO", "https://app.dataforseo.com")
  }
  if (!res.ok) {
    // A non-JSON error body falls back to the HTTP status text.
    const errorBody: unknown = await res.json().catch(() => null)
    throw new Error(
      `DataForSEO: HTTP ${res.status} ${statusMessageOf(errorBody) ?? res.statusText}`,
    )
  }
  return res.json()
}
