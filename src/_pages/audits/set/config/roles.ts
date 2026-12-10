import type { SetRole } from "@/shared/domain"

/** What the other intents do to the score; ready to book names its weight per group. */
export const roleNotes: Record<Exclude<SetRole, "ready">, string> = {
  wider: "Asked, but kept out of the score: its own line in the report.",
  "leave-out": "Not asked.",
}

export const roleLabels: Record<SetRole, string> = {
  ready: "Ready to book",
  wider: "Wider local demand",
  "leave-out": "Leave out",
}
