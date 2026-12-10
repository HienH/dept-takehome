import "server-only"
import { existsSync, readFileSync } from "node:fs"
import type { RunRef } from "@/shared/domain"
import { runPaths } from "@/shared/store/paths"

/** The last lines the run script printed, or null before it has printed anything. */
export function runLogTail(ref: RunRef, lines = 40): string | null {
  const file = runPaths(ref).runLog
  if (!existsSync(file)) return null
  const text = readFileSync(file, "utf8").trimEnd()
  return text === "" ? null : text.split("\n").slice(-lines).join("\n")
}
