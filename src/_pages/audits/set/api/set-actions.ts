"use server"
/* eslint-disable @typescript-eslint/require-await -- Next.js needs every server action to be async; the set file reads and writes are synchronous. */

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { auditSlug, loadSet } from "@/entities/question-set/index.server"
import { questionLimits, specsaversEyeTest } from "@/shared/config"
import { routes } from "@/shared/config/routes"
import {
  approveSet,
  confirmGroups,
  copyAsDraft,
  newSetId,
  setDraftQuestions,
  type QuestionSetFile,
} from "@/shared/domain"
import { requireLocal, runScript } from "@/shared/local"
import { listSets, writeSet } from "@/shared/store/sets"
import { idleForm, type FormState } from "../model/form-state"
import { fieldName } from "../model/field-names"
import {
  askedQuestions,
  groupsFromForm,
  mustWinFromForm,
  questionsFromForm,
} from "../model/set-form"
import { findSet } from "./set-route"

/** Checkpoint 1: each group's role and must win. */
export async function saveGroupsAction(
  setId: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  requireLocal()
  const set = findSet(setId)
  try {
    const confirmed = confirmGroups(set, groupsFromForm(set.groups, form))
    writeSet(auditSlug, {
      ...confirmed,
      // A group now left out is not asked, so its question goes.
      questions: askedQuestions(confirmed.questions, confirmed.groups),
    })
  } catch (error) {
    return failed(error)
  }
  return saved(setId, "Groups saved.")
}

/** "Write questions": the paid drafting script, after the operator confirmed its cost. */
export async function writeQuestionsAction(setId: string): Promise<FormState> {
  requireLocal()
  const set = findSet(setId)
  try {
    const result = await runScript("set-draft", ["--set", set.id, "--yes"])
    if (!result.ok) {
      return {
        ...idleForm,
        failure: {
          message: "Writing the questions failed.",
          output: result.output,
        },
      }
    }
  } catch (error) {
    return failed(error)
  }
  return saved(setId, "Questions written. Check them below.")
}

/** Checkpoint 2: saves the questions and must win, then approves the set when asked to. */
export async function saveQuestionsAction(
  setId: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  requireLocal()
  const set = findSet(setId)
  let edited: QuestionSetFile
  try {
    edited = setDraftQuestions(
      confirmGroups(set, mustWinFromForm(set.groups, form)),
      questionsFromForm(set, form),
    )
    writeSet(auditSlug, edited)
  } catch (error) {
    return failed(error)
  }
  if (form.get(fieldName.intent) !== "approve") {
    return saved(setId, "Questions saved.")
  }
  try {
    const note = form.get(fieldName.note)
    writeSet(
      auditSlug,
      approveSet({
        set: edited,
        previous: basedOn(edited),
        brand: specsaversEyeTest,
        limits: questionLimits,
        now: new Date().toISOString(),
        operatorNote:
          typeof note === "string" && note.trim() !== "" ? note.trim() : null,
      }),
    )
  } catch (error) {
    // The edits are saved; only the approval was refused.
    revalidatePath(routes.set(setId))
    return failed(error, "Questions saved but not approved. ")
  }
  return saved(setId, "Questions approved.")
}

/** "Edit as a new set": a draft copy at the question step, then its page. */
export async function copyAsNewSetAction(setId: string): Promise<FormState> {
  requireLocal()
  const set = findSet(setId)
  const now = new Date().toISOString()
  let copy: QuestionSetFile
  try {
    const taken = listSets(auditSlug).map((other) => other.id)
    copy = copyAsDraft(set, newSetId(now, taken), now)
    writeSet(auditSlug, copy)
  } catch (error) {
    return failed(error)
  }
  revalidatePath(routes.home())
  redirect(routes.set(copy.id))
}

/** The set a copy was made from; a copy whose original is gone cannot be approved. */
function basedOn(set: QuestionSetFile): QuestionSetFile | null {
  if (set.basedOn === null) return null
  const previous = loadSet(set.basedOn)
  if (!previous) {
    throw new Error(`Set ${set.basedOn}, which this set copies, is missing`)
  }
  return previous
}

function saved(setId: string, message: string): FormState {
  revalidatePath(routes.set(setId))
  revalidatePath(routes.home())
  return { ...idleForm, message }
}

function failed(error: unknown, before = ""): FormState {
  const reason = error instanceof Error ? error.message : String(error)
  return {
    ...idleForm,
    failure: { message: `${before}${reason}`, output: null },
  }
}
