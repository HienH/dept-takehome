import { spawnSync } from "node:child_process"
import { models } from "../src/shared/config"
import { withRetry } from "../src/shared/lib/retry"
import { flags, keys, main } from "./cli"

/** Every key a full run needs; `.env.example` lists the same names. */
const keyNames = [
  "DATAFORSEO_LOGIN",
  "DATAFORSEO_PASSWORD",
  "OPENAI_API_KEY",
  "GEMINI_API_KEY",
  "ANTHROPIC_API_KEY",
] as const

type Keys = Record<(typeof keyNames)[number], string>

/**
 * One free call per key with `--live`: the account balance for DataForSEO, and
 * a lookup of each configured model id, which also proves the id exists.
 */
const liveChecks: { name: string; request: (env: Keys) => Request }[] = [
  {
    name: "DataForSEO account",
    request: (env) =>
      new Request("https://api.dataforseo.com/v3/appendix/user_data", {
        headers: {
          Authorization: `Basic ${Buffer.from(`${env.DATAFORSEO_LOGIN}:${env.DATAFORSEO_PASSWORD}`).toString("base64")}`,
        },
      }),
  },
  ...[models.engines.chatgpt, models.drafter].map((id) => ({
    name: `OpenAI model ${id}`,
    request: (env: Keys) =>
      new Request(`https://api.openai.com/v1/models/${id}`, {
        headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}` },
      }),
  })),
  {
    name: `Gemini model ${models.engines.gemini}`,
    request: (env) =>
      new Request(
        `https://generativelanguage.googleapis.com/v1beta/models/${models.engines.gemini}`,
        { headers: { "x-goog-api-key": env.GEMINI_API_KEY } },
      ),
  },
  ...[...new Set([models.labeller, models.merger, models.planner])].map(
    (id) => ({
      name: `Anthropic model ${id}`,
      request: (env: Keys) =>
        new Request(`https://api.anthropic.com/v1/models/${id}`, {
          headers: {
            "x-api-key": env.ANTHROPIC_API_KEY,
            "anthropic-version": "2023-06-01",
          },
        }),
    }),
  ),
]

await main(async () => {
  const { live = false } = flags({ live: { type: "boolean" } })

  for (const check of ["format:check", "lint", "typecheck", "test"]) {
    console.log(`\n> npm run ${check}`)
    const { status } = spawnSync("npm", ["run", "--silent", check], {
      stdio: "inherit",
    })
    if (status !== 0) throw new Error(`Preflight stopped: ${check} failed.`)
  }

  // Names only: throws naming any missing key, never prints a value.
  const env: Keys = keys([...keyNames])
  console.log(`\nKeys present: ${keyNames.join(", ")}`)
  if (!live) return

  let failed = 0
  for (const { name, request } of liveChecks) {
    try {
      await withRetry(async () => {
        const res = await fetch(request(env))
        if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`)
      })
      console.log(`ok    ${name}`)
    } catch (error) {
      failed++
      console.log(`FAIL  ${name}: ${(error as Error).message}`)
    }
  }
  if (failed > 0) throw new Error(`${failed} live checks failed.`)
  console.log("Every key works.")
})
