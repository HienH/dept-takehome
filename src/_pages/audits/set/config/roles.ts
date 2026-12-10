import type { SetRole } from "@/shared/domain"

export const roleLabels: Record<SetRole, string> = {
  ready: "Ready to book",
  wider: "Wider local demand",
  "leave-out": "Leave out",
}
