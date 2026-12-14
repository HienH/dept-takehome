import { models } from "../src/shared/config"
import { withRetry } from "../src/shared/lib/retry"
import { keys } from "./cli"

/** Every key a full run needs; `.env.example` lists the same names. */
export const keyNames = [
  "DATAFORSEO_LOGIN",
  "DATAFORSEO_PASSWORD",
  "OPENAI_API_KEY",
  "GEMINI_API_KEY",
  "ANTHROPIC_API_KEY",
] as const

type Keys = Record<(typeof keyNames)[number], string>

/**
 * One free call per key: the account balance for DataForSEO, and a lookup of
 * each configured model id, which also proves the id exists.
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
  {
    name: `OpenAI model ${models.engines.chatgpt}`,
    request: (env) =>
      new Request(
        `https://api.openai.com/v1/models/${models.engines.chatgpt}`,
        { headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}` } },
      ),
  },
  {
    name: `Gemini model ${models.engines.gemini}`,
    request: (env) =>
      new Request(
        `https://generativelanguage.googleapis.com/v1beta/models/${models.engines.gemini}`,
        { headers: { "x-goog-api-key": env.GEMINI_API_KEY } },
      ),
  },
  ...[
    ...new Set([
      models.drafter,
      models.grouper,
      models.labeller,
      models.merger,
      models.planner,
    ]),
  ].map((id) => ({
    name: `Anthropic model ${id}`,
    request: (env: Keys) =>
      new Request(`https://api.anthropic.com/v1/models/${id}`, {
        headers: {
          "x-api-key": env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
      }),
  })),
]

/**
 * Checks every key is present, then that each one works with one free call,
 * all at once. Prints one line per check; throws naming how many failed.
 */
export async function checkKeys(): Promise<void> {
  // Names only: throws naming any missing key, never prints a value.
  const env: Keys = keys([...keyNames])
  const outcomes = await Promise.all(
    liveChecks.map((check) => runLiveCheck(check, env)),
  )
  liveChecks.forEach((check, i) => {
    const outcome = outcomes[i]
    console.log(
      outcome === "ok"
        ? `ok    ${check.name}`
        : `FAIL  ${check.name}: ${outcome}`,
    )
  })
  const failed = liveChecks.filter((_, i) => outcomes[i] !== "ok")
  if (failed.length > 0) {
    throw new Error(
      `Key failed: ${failed.map((check) => check.name).join(", ")}.`,
    )
  }
  console.log("Every key works.")
}

/**
 * A fixed message per outcome, never an error's own message: a malformed key
 * can appear in the error a request or header throws.
 */
async function runLiveCheck(
  check: (typeof liveChecks)[number],
  env: Keys,
): Promise<string> {
  let request: Request
  try {
    request = check.request(env)
  } catch {
    return "request could not be built (is the key malformed?)"
  }
  try {
    // One try: a lookup that fails is a wrong key or id, not a blip.
    const res = await withRetry(() => fetch(request), { tries: 1 })
    return res.ok ? "ok" : `HTTP ${res.status}`
  } catch {
    return "no response (network error)"
  }
}
