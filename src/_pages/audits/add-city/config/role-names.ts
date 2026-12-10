import type { QuestionRole } from "@/shared/domain"

/** The role a search group gets in one city, by the 50-a-month rule. */
export const roleNames = {
  weighted: "Weighted: 50 or more a month",
  counted: "Counted: under 50 a month",
  separate: "Separate: wider local demand",
} as const satisfies Record<QuestionRole, string>
