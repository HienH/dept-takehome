import { existsSync, readdirSync } from "node:fs"

/** The names of the folders directly in `dir`; a missing folder has none. */
export function subfolders(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
}
