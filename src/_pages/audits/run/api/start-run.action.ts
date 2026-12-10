"use server"

import { redirect } from "next/navigation"
import {
  auditSlug,
  loadCities,
  loadCityRun,
  loadSet,
} from "@/entities/question-set/index.server"
import { routes } from "@/shared/config/routes"
import { slugify } from "@/shared/domain"
import { formText } from "@/shared/lib/form-text"
import { ukNow } from "@/shared/lib/run-window"
import { requireLocal, startDetached } from "@/shared/local"
import { runPaths } from "@/shared/store/paths"
import type { ActionFailure } from "@/shared/ui/action-error"

/**
 * Starts the run script detached, or resumes a stopped run with its date. The
 * script runs every stage and writes progress.json; the screen polls it.
 */
export async function startRun(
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
    return failure("Add the city to the question set first.")
  }
  const now = ukNow()
  const { run, otherSetToday } = loadCityRun(set.id, city, now.date)
  if (otherSetToday) {
    return failure(
      "This city already ran another question set today. One run per city per UK day.",
    )
  }
  if (run?.status.running) return failure("This run is already running.")
  const resumeDate = formText(form, "date")
  if (resumeDate !== "" && resumeDate !== run?.ref.date) {
    return failure("The page is out of date. Reload it and try again.")
  }
  const outsideWindowOk = form.get("outsideWindow") === "yes"
  if (!now.inWindow && !outsideWindowOk) {
    return failure(
      "It is outside the run window. Tick the box to start anyway.",
    )
  }

  const date = resumeDate || now.date
  const args = [
    "--set",
    set.id,
    "--city",
    city,
    ...(resumeDate ? ["--date", resumeDate] : []),
    ...(outsideWindowOk ? ["--outside-window-ok"] : []),
  ]
  let pid: number
  try {
    pid = await startDetached(
      "audit-run",
      args,
      runPaths({ auditSlug, city, date }).runLog,
    )
  } catch (error) {
    return {
      message: "The run could not start.",
      output: error instanceof Error ? error.message : String(error),
    }
  }
  // The pid lets the screen tell "starting" from "stopped" before the
  // script's first progress write.
  redirect(`${routes.runScreen(set.id, city)}?pid=${pid}`)
}

function failure(message: string): ActionFailure {
  return { message, output: null }
}
