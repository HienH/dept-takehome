"use server"

import { redirect } from "next/navigation"
import {
  loadCityLocation,
  loadHome,
} from "@/entities/question-set/index.server"
import { routes } from "@/shared/config/routes"
import { formText } from "@/shared/lib/form-text"
import { requireLocal, runScript } from "@/shared/local"
import type { ActionFailure } from "@/shared/ui/action-error"
import { parseSeeds } from "../model/seeds"

/**
 * The paid step that starts a set from scratch: DataForSEO suggests searches
 * for the city and Claude groups them. Opens the new draft set.
 */
export async function suggestSet(
  _previous: ActionFailure | null,
  form: FormData,
): Promise<ActionFailure | null> {
  requireLocal()
  const picked = loadCityLocation(formText(form, "location"))
  if (!picked) return { message: "Pick a city from the list.", output: null }
  const parsed = parseSeeds(formText(form, "seeds"))
  if ("problem" in parsed) return { message: parsed.problem, output: null }

  const before = new Set(setIds())
  const { ok, output } = await runScript("set-suggest", [
    "--location",
    String(picked.locationCode),
    "--seeds",
    parsed.seeds.join("|"),
    "--yes",
  ])
  if (!ok) return { message: "Getting suggestions failed.", output }

  // The script names the set; the one id that was not there before is it.
  const [created, ...others] = setIds().filter((id) => !before.has(id))
  redirect(
    created !== undefined && others.length === 0
      ? routes.set(created)
      : routes.audits(),
  )
}

function setIds(): string[] {
  return loadHome().map((block) => block.set.id)
}
