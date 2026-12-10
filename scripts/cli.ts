import { createInterface } from "node:readline/promises"
import { parseArgs, type ParseArgsOptionsConfig } from "node:util"
import { z } from "zod"
import { dataForSeo, paths, specsaversEyeTest } from "../src/shared/config"
import {
  auditSlugOf,
  cityFromLocation,
  DataForSeoLocationSchema,
  RunRefSchema,
  type City,
  type CityRef,
  type QuestionSetFile,
  type RunRef,
  type TurnUsage,
} from "../src/shared/domain"
import { requireEnv } from "../src/shared/lib/env"
import { readJsonOr } from "../src/shared/store/json-file"
import { readSet } from "../src/shared/store/sets"

/** The one brand and service every script works on. */
export const brand = specsaversEyeTest

/** The brand's audit folder name: data/audits/<auditSlug>/ */
export const auditSlug = auditSlugOf(brand)

/** Parses the flags a script accepts; any other flag is an error. */
export function flags<T extends ParseArgsOptionsConfig>(options: T) {
  return parseArgs({ options, strict: true }).values
}

/** The city folder named by `--city <slug>`. */
export function cityFlag(city: string | undefined): CityRef {
  if (city === undefined) throw new Error("Pass the city: --city <slug>")
  return { auditSlug, city }
}

/** The question set named by `--set <id>`. */
export function setFlag(id: string | undefined): QuestionSetFile {
  if (id === undefined) throw new Error("Pass the question set: --set <id>")
  return readSet(auditSlug, id)
}

/** The run folder named by `--city` and `--date`. */
export function runRef(
  city: string | undefined,
  date: string | undefined,
): RunRef {
  const ref = RunRefSchema.safeParse({ ...cityFlag(city), date })
  if (!ref.success) {
    throw new Error("Pass the run folder date: --date YYYY-MM-DD")
  }
  return ref.data
}

/**
 * The city named by `--location <code>`, from the saved DataForSEO locations
 * list that `npm run locations` writes.
 */
export function locationFlag(code: string | undefined): City {
  const locationCode = Number(code)
  if (code === undefined || !Number.isInteger(locationCode)) {
    throw new Error("Pass the DataForSEO location code: --location <code>")
  }
  const locations = readJsonOr(
    paths.locationsCache,
    z.array(DataForSeoLocationSchema),
    null,
  )
  if (locations === null) {
    throw new Error(
      `${paths.locationsCache} is missing. Run npm run locations first.`,
    )
  }
  const location = locations.find((l) => l.locationCode === locationCode)
  if (!location) {
    throw new Error(
      `Location ${locationCode} is not in ${paths.locationsCache}`,
    )
  }
  const parent =
    locations.find((l) => l.locationCode === location.parentCode) ?? null
  return cityFromLocation(location, parent, dataForSeo)
}

/** The keys a script needs, by name. Throws naming any that are missing. */
export function keys<N extends string>(names: N[]): Record<N, string> {
  // Typed by name: requireEnv returns every name asked for, or throws.
  return requireEnv(names)
}

/** True when a person can answer a question on stdin. */
export function isInteractive(): boolean {
  return process.stdin.isTTY === true
}

/** Asks on stdin; anything but "y" is a no. */
export async function confirm(question: string): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  try {
    const answer = await rl.question(`${question} (y/N) `)
    return answer.trim().toLowerCase() === "y"
  } finally {
    rl.close()
  }
}

/**
 * The gate before paid calls: `--yes`, or a yes typed at the prompt. Without
 * a terminal to ask on, only `--yes` goes ahead.
 */
export async function confirmPaid(yes: boolean, what: string): Promise<void> {
  console.log(what)
  if (yes) return
  if (!isInteractive()) {
    throw new Error("This makes paid calls. Pass --yes to go ahead.")
  }
  if (!(await confirm("Go ahead?"))) throw new Error("Cancelled.")
}

/** "$0.0123", with "estimated" when a search count had to be guessed. */
export function usd(amount: number, estimated = false): string {
  return `$${amount.toFixed(4)}${estimated ? " (estimated)" : ""}`
}

export function usageLine(name: string, usage: TurnUsage): string {
  return `${name} cost: ${usd(usage.costUsd, usage.searchCostEstimated)}, ${usage.inputTokens} input and ${usage.outputTokens} output tokens`
}

/** Runs a script, printing only the error message and exiting with 1 on failure. */
export async function main(script: () => Promise<void> | void): Promise<void> {
  try {
    await script()
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
