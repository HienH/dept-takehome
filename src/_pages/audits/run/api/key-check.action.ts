"use server"

import { requireLocal, runScript } from "@/shared/local"

/** The free key check: format, lint, types, tests and every key present. Never `--live`. */
export async function runPreflight(): Promise<{
  ok: boolean
  output: string
}> {
  requireLocal()
  return runScript("preflight", [])
}
