import type { SetStatus } from "@/shared/domain"

/** What a set still in the works needs next; an approved set needs nothing. */
export const nextStep: Record<SetStatus, string | null> = {
  draft: "Next: confirm the groups",
  "groups-confirmed": "Next: write and approve the questions",
  approved: null,
}
