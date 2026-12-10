"use server"

import { redirect } from "next/navigation"
import { loadCityLocation, loadSet } from "@/entities/question-set/index.server"
import { routes } from "@/shared/config/routes"
import { formText } from "@/shared/lib/form-text"
import { requireLocal, runScript } from "@/shared/local"
import type { ActionFailure } from "@/shared/ui/action-error"

/**
 * Adds the city to an approved set: its volumes (saved, replayed or one paid
 * call, the cost the button named) and its questions. Then the volumes and
 * the run step.
 */
export async function addCity(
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

  const { ok, output } = await runScript("city-add", [
    "--set",
    set.id,
    "--location",
    String(picked.locationCode),
    "--yes",
  ])
  if (!ok) return { message: "Adding the city failed.", output }
  redirect(routes.addCity(set.id, { city: picked.slug }))
}

function failure(message: string): ActionFailure {
  return { message, output: null }
}
