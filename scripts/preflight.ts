import { spawnSync } from "node:child_process"
import { flags, keys, main } from "./cli"
import { checkKeys, keyNames } from "./key-checks"

await main(async () => {
  const { live = false } = flags({ live: { type: "boolean" } })

  for (const check of ["format:check", "lint", "typecheck", "test"]) {
    console.log(`\n> npm run ${check}`)
    const { status } = spawnSync("npm", ["run", "--silent", check], {
      stdio: "inherit",
    })
    if (status !== 0) throw new Error(`Preflight stopped: ${check} failed.`)
  }

  if (live) {
    console.log("")
    await checkKeys()
    return
  }
  // Names only: throws naming any missing key, never prints a value.
  keys([...keyNames])
  console.log(`\nKeys present: ${keyNames.join(", ")}`)
})
