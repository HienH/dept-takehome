import type { z } from "zod"

/** Every read and write is validated with its schema. */
export function readJson<T>(_path: string, _schema: z.ZodType<T>): T {
  throw new Error("not implemented")
}

/** Like readJson, but a missing file returns `fallback`. */
export function readJsonOr<T>(
  _path: string,
  _schema: z.ZodType<T>,
  _fallback: T,
): T {
  throw new Error("not implemented")
}

export function writeJson<T>(
  _path: string,
  _schema: z.ZodType<T>,
  _value: T,
): void {
  throw new Error("not implemented")
}

/** For raw files: throws if the file already exists. */
export function writeOnce<T>(
  _path: string,
  _schema: z.ZodType<T>,
  _value: T,
): void {
  throw new Error("not implemented")
}
