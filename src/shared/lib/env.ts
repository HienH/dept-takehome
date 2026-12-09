import { config } from "dotenv"
import { paths } from "../config"

/** Reads keys from `.env.local`. Names missing keys; never prints a value. */
export function requireEnv(names: string[]): Record<string, string> {
  // A missing file is fine when the keys are already set in the shell.
  config({ path: paths.envFile, quiet: true })
  const values: Record<string, string> = {}
  const missing: string[] = []
  for (const name of names) {
    const value = process.env[name]
    if (value) values[name] = value
    else missing.push(name)
  }
  if (missing.length > 0) {
    throw new Error(
      `Missing in ${paths.envFile} or the environment: ${missing.join(", ")}`,
    )
  }
  return values
}
