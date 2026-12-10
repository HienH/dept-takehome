"use server"

import { redirect } from "next/navigation"
import {
  hasRunOn,
  loadCityLocation,
  loadSet,
  startAuditRun,
} from "@/entities/question-set/index.server"
import { routes } from "@/shared/config/routes"
import { formText } from "@/shared/lib/form-text"
import { ukNow } from "@/shared/lib/uk-time"
import { requireLocal, runScript } from "@/shared/local"
import type { ActionFailure } from "@/shared/ui/action-error"

/**
 * Adds the city to an approved set and runs the audit there: the key check
 * first (never `--live`), then the city's volumes (saved, replayed or one
 * paid call) and questions, then the run, detached. Opens the run screen.
 */
export async function addCityAndRun(
  _previous: ActionFailure | null,
  form: FormData,
): Promise<ActionFailure | null> {
  requireLocal()
  const set = loadSet(formText(form, "setId"))
  if (set?.status !== "approved") {
    return failure("Only an approved question set can add a city.")
  }
  const picked = loadCityLocation(formText(form, "location"))
  if (!picked) return failure("Pick a city from the list.")
  const today = ukNow().date
  if (hasRunOn(picked.slug, today)) {
    return failure(
      `${picked.city.name} already has a run today. One run per city per UK day: open it from the home page.`,
    )
  }

  const check = await runScript("preflight", [])
  if (!check.ok) {
    return {
      message: "The key check failed, so nothing was added or run.",
      output: check.output,
    }
  }
  const added = await runScript("city-add", [
    "--set",
    set.id,
    "--location",
    String(picked.locationCode),
    "--yes",
  ])
  if (!added.ok) {
    return { message: "Adding the city failed.", output: added.output }
  }

  let pid: number
  try {
    pid = await startAuditRun(set.id, picked.slug, today)
  } catch (error) {
    return {
      message: `${picked.city.name} was added, but the run could not start.`,
      output: error instanceof Error ? error.message : String(error),
    }
  }
  // The pid lets the screen tell "starting" from "stopped" before the
  // script's first progress write.
  redirect(routes.runScreen(set.id, picked.slug, { pid }))
}

function failure(message: string): ActionFailure {
  return { message, output: null }
}
