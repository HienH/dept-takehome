"use server"

import { redirect } from "next/navigation"
import {
  loadCities,
  loadCityVolumes,
  loadSet,
  startCityRun,
} from "@/entities/question-set/index.server"
import { routes } from "@/shared/config/routes"
import { slugify } from "@/shared/domain"
import { formText } from "@/shared/lib/form-text"
import { requireLocal } from "@/shared/local"
import type { ActionFailure } from "@/shared/ui/action-error"

/** Starts the run of an added city, then opens its progress page. */
export async function startCityRunAction(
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
  const started = await startCityRun(set, city)
  if (!started.ok) return started.failure
  // The pid lets the screen tell "starting" from "stopped" before the
  // script's first progress write.
  redirect(routes.runScreen(set.id, started.slug, { pid: started.pid }))
}

function failure(message: string): ActionFailure {
  return { message, output: null }
}
