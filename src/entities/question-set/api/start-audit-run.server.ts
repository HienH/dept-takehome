import "server-only"
import { startDetached } from "@/shared/local"
import { runPaths } from "@/shared/store/paths"
import { auditSlug } from "./audit-slug"

/**
 * Starts the run script detached for one set in one city on one UK day; the
 * same date resumes that run folder. Its output goes to the folder's
 * run.log. Resolves with the script's process id.
 */
export function startAuditRun(
  setId: string,
  city: string,
  date: string,
): Promise<number> {
  return startDetached(
    "audit-run",
    // The screen's button, which names the cost, is the operator's yes.
    ["--set", setId, "--city", city, "--date", date, "--yes"],
    runPaths({ auditSlug, city, date }).runLog,
  )
}
