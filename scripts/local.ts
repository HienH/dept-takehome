import { spawn } from "node:child_process"
import { localAudits } from "../src/shared/config"
import { checkKeys } from "./key-checks"

/**
 * `npm run local`: checks every key once (one free call each), then starts the
 * local screens. The site starts either way; when a key failed, the screens
 * say what failed and every form on them is off until a restart.
 */
let failure = ""
try {
  await checkKeys()
} catch (error) {
  failure = error instanceof Error ? error.message : String(error)
  console.error(`\n${failure} Fix .env.local, then restart npm run local.\n`)
}

const next = spawn("next", ["dev"], {
  stdio: "inherit",
  env: {
    ...process.env,
    [localAudits.envFlag]: "1",
    [localAudits.keysFailedEnv]: failure,
  },
})
next.once("exit", (code) => process.exit(code ?? 0))
