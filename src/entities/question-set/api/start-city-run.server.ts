import "server-only"
import { slugify, type City, type QuestionSetFile } from "@/shared/domain"
import { ukNow } from "@/shared/lib/uk-time"
import { runScript } from "@/shared/local"
import type { ActionFailure } from "@/shared/ui/action-error"
import { hasCityVolumes } from "./cities.server"
import { hasRunOn } from "./runs.server"
import { startAuditRun } from "./start-audit-run.server"

export type CityRunStart =
  | { ok: true; slug: string; pid: number }
  | { ok: false; failure: ActionFailure }

/**
 * Runs an approved set in one city today: the city's volumes for the set
 * first when it has none (free when saved, else one DataForSEO call), then
 * the key check (never `--live`), then the run script, detached.
 */
export async function startCityRun(
  set: QuestionSetFile,
  city: City,
): Promise<CityRunStart> {
  const slug = slugify(city.name)
  const date = ukNow().date
  if (hasRunOn(slug, date)) {
    return failed(
      `${city.name} already has a run today. One run per city per UK day: open it from the home page.`,
    )
  }
  if (!hasCityVolumes(set.id, slug)) {
    const added = await runScript("city-add", [
      "--set",
      set.id,
      "--location",
      String(city.dataForSeoLocationCode),
      "--yes",
    ])
    if (!added.ok) {
      return failed(
        `Getting the ${city.name} search volumes failed, so the run did not start.`,
        added.output,
      )
    }
  }
  const check = await runScript("preflight", [])
  if (!check.ok) {
    return failed(
      "The key check failed, so the run did not start.",
      check.output,
    )
  }
  try {
    return { ok: true, slug, pid: await startAuditRun(set.id, slug, date) }
  } catch (error) {
    return failed(
      "The run could not start.",
      error instanceof Error ? error.message : String(error),
    )
  }
}

function failed(message: string, output: string | null = null): CityRunStart {
  return { ok: false, failure: { message, output } }
}
