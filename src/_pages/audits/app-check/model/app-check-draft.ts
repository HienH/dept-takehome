import { z } from "zod"
import { AppCheckFileSchema, type AppCheckFile } from "@/shared/domain"
import { formText } from "@/shared/lib/form-text"
import { checkedApps } from "../config/apps"
import type {
  AppCheckDraft,
  AppDraft,
  YesNoAnswer,
} from "./app-check-draft.types"

/** The saved check as form answers; an app not saved is "not checked" today. */
export function draftFromSaved(
  saved: AppCheckFile,
  today: string,
): AppCheckDraft {
  return perApp((app) => {
    const check = saved.find((each) => each.app === app.name)
    return {
      level3: answerOf(check?.level3),
      level4: answerOf(check?.level4),
      recordingUrl: check?.recordingUrl ?? "",
      date: check?.date ?? today,
    }
  })
}

/** The posted form as answers, field names `<app key>-<field>`. */
export function draftFromForm(form: FormData): AppCheckDraft {
  return perApp((app) => {
    const field = (name: string) => formText(form, `${app.key}-${name}`)
    return {
      level3: toAnswer(field("level3")),
      level4: toAnswer(field("level4")),
      recordingUrl: field("recordingUrl"),
      date: field("date"),
    }
  })
}

/**
 * The answers as app-check.json. Yes is a pass, no a fail. An app with both
 * levels "not checked" and no link is left out, which the report shows as not
 * checked; an app half filled in is a problem.
 */
export function checksFromDraft(
  draft: AppCheckDraft,
): { checks: AppCheckFile } | { problem: string } {
  const checks: AppCheckFile = []
  for (const app of checkedApps) {
    const { level3, level4, recordingUrl, date } = draft[app.key]
    if (level3 === "none" && level4 === "none" && recordingUrl === "") continue
    if (level3 === "none" || level4 === "none") {
      return {
        problem: `${app.name}: answer both questions, or set both to "Not checked" and clear the link.`,
      }
    }
    const problem = fieldProblem(recordingUrl, date)
    if (problem) return { problem: `${app.name}: ${problem}` }
    checks.push({
      app: app.name,
      level3: level3 === "yes" ? "pass" : "fail",
      level4: level4 === "yes" ? "pass" : "fail",
      date,
      recordingUrl,
    })
  }
  // Every field is checked above, so a failure here is a bug and throws.
  return { checks: AppCheckFileSchema.parse(checks) }
}

/** What is wrong with an answered app's link or date, in words, or null. */
function fieldProblem(recordingUrl: string, date: string): string | null {
  if (recordingUrl === "") return "add the recording link."
  if (!z.url().safeParse(recordingUrl).success) {
    return "the recording link must be a full web address, starting https://."
  }
  if (date === "") return "add the date checked."
  if (!z.iso.date().safeParse(date).success) {
    return "the date checked must be a real date."
  }
  return null
}

/** One draft per checked app. */
function perApp(
  draftOf: (app: (typeof checkedApps)[number]) => AppDraft,
): AppCheckDraft {
  // The keys come from the same const list the type does.
  return Object.fromEntries(
    checkedApps.map((app) => [app.key, draftOf(app)]),
  ) as AppCheckDraft
}

function answerOf(level: "pass" | "fail" | undefined): YesNoAnswer {
  if (level === "pass") return "yes"
  if (level === "fail") return "no"
  return "none"
}

function toAnswer(value: string): YesNoAnswer {
  return value === "yes" || value === "no" ? value : "none"
}
