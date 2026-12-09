import { formatPercent } from "@/shared/lib/format-percent"

/** "31%", or "No figure" when nothing counted towards the share. */
export function formatShare(share: number | null): string {
  return share === null ? "No figure" : formatPercent(share)
}
