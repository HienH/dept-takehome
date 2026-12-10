import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs"
import { dirname, join } from "node:path"
import { z } from "zod"

/** Every read and write is validated with its schema. */
export function readJson<T>(path: string, schema: z.ZodType<T>): T {
  return validate(path, schema, parseJson(path, readFileSync(path, "utf8")))
}

/** Like readJson, but a missing file returns `fallback`. */
export function readJsonOr<T>(
  path: string,
  schema: z.ZodType<T>,
  fallback: T,
): T {
  return existsSync(path) ? readJson(path, schema) : fallback
}

/** Every JSON file in `dir`, in name order; a missing folder is empty. */
export function readJsonDir<T>(dir: string, schema: z.ZodType<T>): T[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => readJson(join(dir, name), schema))
}

export function writeJson<T>(
  path: string,
  schema: z.ZodType<T>,
  value: T,
): void {
  write(path, schema, value, "w")
}

/** For raw files: throws if the file already exists. */
export function writeOnce<T>(
  path: string,
  schema: z.ZodType<T>,
  value: T,
): void {
  // "wx" fails with EEXIST instead of overwriting.
  write(path, schema, value, "wx")
}

function write<T>(
  path: string,
  schema: z.ZodType<T>,
  value: T,
  flag: "w" | "wx",
): void {
  const valid = validate(path, schema, value)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, `${JSON.stringify(valid, null, 2)}\n`, { flag })
}

function parseJson(path: string, text: string): unknown {
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new Error(`${path} is not valid JSON`, { cause: error })
  }
}

function validate<T>(path: string, schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw new Error(`${path} is invalid:\n${z.prettifyError(result.error)}`)
  }
  return result.data
}
