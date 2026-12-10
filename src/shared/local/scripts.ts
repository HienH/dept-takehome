import { spawn } from "node:child_process"
import { closeSync, mkdirSync, openSync } from "node:fs"
import { dirname } from "node:path"
import type { PipelineScript } from "../config"

/**
 * `npm run <name> -- ...args`. The child inherits this process's environment,
 * so keys never go on a command line.
 */
function npmRunArgs(name: PipelineScript, args: string[]): string[] {
  return ["run", name, "--", ...args]
}

/** Runs a short pipeline script to the end; `output` is its stdout and stderr as they came. */
export function runScript(
  name: PipelineScript,
  args: string[],
): Promise<{ ok: boolean; output: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn("npm", npmRunArgs(name, args), {
      stdio: ["ignore", "pipe", "pipe"],
    })
    let output = ""
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => {
      output += chunk
    })
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => {
      output += chunk
    })
    child.once("error", reject)
    child.once("close", (code) => resolve({ ok: code === 0, output }))
  })
}

/**
 * Starts a long pipeline script that outlives the request: its own process
 * group, output appended to `logFile`. Resolves with its process id once it
 * has started.
 */
export function startDetached(
  name: PipelineScript,
  args: string[],
  logFile: string,
): Promise<number> {
  mkdirSync(dirname(logFile), { recursive: true })
  const log = openSync(logFile, "a")
  return new Promise<number>((resolve, reject) => {
    const child = spawn("npm", npmRunArgs(name, args), {
      detached: true,
      stdio: ["ignore", log, log],
    })
    child.once("error", reject)
    child.once("spawn", () => {
      child.unref()
      if (child.pid === undefined) {
        reject(new Error(`npm run ${name} started without a process id`))
      } else {
        resolve(child.pid)
      }
    })
  }).finally(() => closeSync(log))
}
