import { createInterface } from "node:readline/promises"
import { parseArgs, type ParseArgsOptionsConfig } from "node:util"
import { specsaversEyeTest } from "../src/shared/config"
import {
  auditForCity,
  auditSlugOf,
  RunRefSchema,
  type CityRef,
  type QuestionSetFile,
  type RunRef,
  type TurnUsage,
} from "../src/shared/domain"
import { requireEnv } from "../src/shared/lib/env"
import { readCity, readSet } from "../src/shared/store/sets"

/** The one brand and service every script works on. */
export const brand = specsaversEyeTest

/** The city folder named by `--city <slug>`. */
export function cityFlag(city: string | undefined): CityRef {
  if (city === undefined) throw new Error("Pass the city: --city <slug>")
  return { auditSlug: auditSlugOf(brand), city }
}

/** The question set named by `--set <id>`. */
export function setFlag(id: string | undefined): QuestionSetFile {
  if (id === undefined) throw new Error("Pass the question set: --set <id>")
  return readSet(auditSlugOf(brand), id)
}

/** The city folder: data/audits/specsavers-eye-test/london/ */
export const cityRef = cityFlag("london")

/** The imported first question set, until the scripts take --set. */
export const firstSet = setFlag("2026-12-10")

/** London with the imported first question set, until the scripts take --city and --set. */
export const audit = auditForCity(brand, readCity(cityRef), firstSet)

/** Parses the flags a script accepts; any other flag is an error. */
export function flags<T extends ParseArgsOptionsConfig>(options: T) {
  return parseArgs({ options, strict: true }).values
}

/** The run folder named by `--date`, which every stage after run needs. */
export function runRef(date: string | undefined): RunRef {
  const ref = RunRefSchema.safeParse({ ...cityRef, date })
  if (!ref.success) {
    throw new Error("Pass the run folder date: --date YYYY-MM-DD")
  }
  return ref.data
}

/** The keys a script needs, by name. Throws naming any that are missing. */
export function keys<N extends string>(names: N[]): Record<N, string> {
  // Typed by name: requireEnv returns every name asked for, or throws.
  return requireEnv(names)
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
