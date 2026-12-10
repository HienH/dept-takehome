"use server"

import { redirect } from "next/navigation"
import {
  hasRunOn,
  loadCities,
  loadCityVolumes,
  loadSet,
  startAuditRun,
} from "@/entities/question-set/index.server"
import { routes } from "@/shared/config/routes"
import { slugify } from "@/shared/domain"
import { formText } from "@/shared/lib/form-text"
import { ukNow } from "@/shared/lib/uk-time"
import { requireLocal, runScript } from "@/shared/local"
import type { ActionFailure } from "@/shared/ui/action-error"

/**
 * Starts the run of an added city: the key check first (never `--live`),
 * then the run script, detached. Opens the run screen.
 */
export async function startCityRun(
  _previous: ActionFailure | null,
  form: FormData,
): Promise<ActionFailure | null> {
  requireLocal()
  const set = loadSet(formText(form, "setId"))
  if (set?.status !== "approved") {
    return failure("Only an approved question set can run.")
  }
  const slug = formText(form, "city")
  const city = loadCities().find((each) => slugify(each.name) === slug)
  if (!city || loadCityVolumes(set.id, slug) === null) {
    return failure("Add the city first.")
  }
  const today = ukNow().date
  if (hasRunOn(slug, today)) {
    return failure(
      `${city.name} already has a run today. One run per city per UK day: open it from the home page.`,
    )
  }

  const check = await runScript("preflight", [])
  if (!check.ok) {
    return {
      message: "The key check failed, so the run did not start.",
      output: check.output,
    }
  }
  let pid: number
  try {
    pid = await startAuditRun(set.id, slug, today)
  } catch (error) {
    return {
      message: "The run could not start.",
      output: error instanceof Error ? error.message : String(error),
    }
  }
  // The pid lets the screen tell "starting" from "stopped" before the
  // script's first progress write.
  redirect(routes.runScreen(set.id, slug, { pid }))
}

function failure(message: string): ActionFailure {
  return { message, output: null }
}
