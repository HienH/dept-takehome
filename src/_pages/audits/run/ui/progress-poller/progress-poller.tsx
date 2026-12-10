"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import type { ProgressPollerProps } from "./progress-poller.types"

/**
 * Re-reads the run's progress from the server on a timer while the run is
 * going. Renders nothing; the page stops rendering it once the run stops.
 */
export function ProgressPoller({ intervalMs }: ProgressPollerProps) {
  const router = useRouter()
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), intervalMs)
    return () => clearInterval(timer)
  }, [router, intervalMs])
  return null
}
