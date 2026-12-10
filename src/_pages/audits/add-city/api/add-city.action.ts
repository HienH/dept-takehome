"use server"

import { redirect } from "next/navigation"
import { loadCityLocation, loadSet } from "@/entities/question-set/index.server"
import { routes } from "@/shared/config/routes"
import { formText } from "@/shared/lib/form-text"
import { requireLocal, runScript } from "@/shared/local"
import type { ActionFailure } from "@/shared/ui/action-error"

/**
 * Adds the city to an approved set: its volumes (saved, replayed or one paid
 * call) and its questions. Opens the run screen.
 */
export async function addCity(
  _previous: ActionFailure | null,
  form: FormData,
): Promise<ActionFailure | null> {
  requireLocal()
  const set = loadSet(formText(form, "setId"))
  if (set?.status !== "approved") {
    return {
      message: "Only an approved question set can add a city.",
      output: null,
    }
  }
  const picked = loadCityLocation(formText(form, "location"))
  if (!picked) return { message: "Pick a city from the list.", output: null }

  const refresh = form.get("volumes") === "refresh"
  const { ok, output } = await runScript("city-add", [
    "--set",
    set.id,
    "--location",
    String(picked.locationCode),
    ...(refresh ? ["--refresh"] : []),
    "--yes",
  ])
  if (!ok) return { message: "Adding the city failed.", output }
  redirect(routes.runScreen(set.id, picked.slug))
}
