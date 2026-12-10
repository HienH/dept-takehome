"use server"

import { refresh } from "next/cache"
import { requireLocal, runScript } from "@/shared/local"
import type { ActionFailure } from "@/shared/ui/action-error"

/** Runs the free `locations` script, which saves DataForSEO's GB locations list. */
export async function loadCityList(): Promise<ActionFailure | null> {
  requireLocal()
  const { ok, output } = await runScript("locations", [])
  if (!ok) return { message: "Loading the city list failed.", output }
  refresh()
  return null
}
