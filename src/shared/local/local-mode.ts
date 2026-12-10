import { notFound } from "next/navigation"
import { localAudits } from "../config"

/** True only when the site runs as the local audit tool (`npm run local`). */
export function isLocalAudits(): boolean {
  return process.env[localAudits.envFlag] === "1"
}

/** Every `/audits` route and server action calls this first: a 404 unless local. */
export function requireLocal(): void {
  if (!isLocalAudits()) notFound()
}
