"use server"

import { redirect } from "next/navigation"
import { runPhase } from "@/entities/question-set"
import {
  loadCities,
  loadCityRun,
  loadSet,
  startAuditRun,
} from "@/entities/question-set/index.server"
import { routes } from "@/shared/config/routes"
import { slugify } from "@/shared/domain"
import { formText } from "@/shared/lib/form-text"
import { ukNow } from "@/shared/lib/uk-time"
import { requireLocal } from "@/shared/local"
import type { ActionFailure } from "@/shared/ui/action-error"

/**
 * Restarts a stopped run on its own date, detached. Each stage redoes only
 * what failed or is missing; the screen polls progress.json.
 */
export async function resumeRun(
  _previous: ActionFailure | null,
  form: FormData,
): Promise<ActionFailure | null> {
  requireLocal()
  const set = loadSet(formText(form, "setId"))
  if (set?.status !== "approved") {
    return failure("Only an approved question set can run.")
  }
  const city = formText(form, "city")
  if (!loadCities().some((each) => slugify(each.name) === city)) {
    return failure("This city has not been added.")
  }
  const run = loadCityRun(set.id, city, ukNow().date)
  if (run === null || run.ref.date !== formText(form, "date")) {
    return failure("The page is out of date. Reload it and try again.")
  }
  if (runPhase(run.status, false) !== "stopped") {
    return failure("Only a stopped run can resume.")
  }

  let pid: number
  try {
    pid = await startAuditRun(set.id, city, run.ref.date)
  } catch (error) {
    return {
      message: "The run could not start.",
      output: error instanceof Error ? error.message : String(error),
    }
  }
  // The pid lets the screen tell "starting" from "stopped" before the
  // script's first progress write.
  redirect(routes.runScreen(set.id, city, { pid }))
}

function failure(message: string): ActionFailure {
  return { message, output: null }
}
