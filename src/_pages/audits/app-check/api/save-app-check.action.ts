"use server"

import { redirect } from "next/navigation"
import { loadAppCheck } from "@/entities/question-set/index.server"
import { routes } from "@/shared/config/routes"
import { AppCheckFileSchema } from "@/shared/domain"
import { formText } from "@/shared/lib/form-text"
import { requireLocal } from "@/shared/local"
import { writeJson } from "@/shared/store/json-file"
import { runPaths } from "@/shared/store/paths"
import { checksFromDraft, draftFromForm } from "../model/app-check-draft"
import type { AppCheckFormState } from "../model/app-check-draft.types"

/** Saves the hand check to the run's app-check.json, which the report reads. */
// A server action must be async, though this one only writes a file.
// eslint-disable-next-line @typescript-eslint/require-await
export async function saveAppCheck(
  _previous: AppCheckFormState | null,
  form: FormData,
): Promise<AppCheckFormState | null> {
  requireLocal()
  const ref = {
    auditSlug: formText(form, "runAudit"),
    city: formText(form, "runCity"),
    date: formText(form, "runDate"),
  }
  const draft = draftFromForm(form)
  // Null for anything that is not a run folder, so no path leaves data/.
  if (loadAppCheck(ref) === null) {
    return {
      failure: { message: "There is no such run.", output: null },
      draft,
    }
  }
  const result = checksFromDraft(draft)
  if ("problem" in result) {
    return { failure: { message: result.problem, output: null }, draft }
  }
  writeJson(runPaths(ref).appCheck, AppCheckFileSchema, result.checks)
  redirect(routes.appCheck(ref, { saved: true }))
}
