import { useEffect, useState, useSyncExternalStore } from "react"
import { flushSync } from "react-dom"
import { noFilters } from "./filters"
import type { Filters } from "./filters"

/**
 * The filter state. When a same-page link (a plan's evidence, say) points at
 * an answer the filters hide, the filters clear so the link lands. On first
 * load nothing is filtered, so a link from another page always lands.
 */
export function useAnswerFilters() {
  const [filters, setFilters] = useState(noFilters)

  useEffect(() => {
    const revealTarget = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      const target = id ? document.getElementById(id) : null
      if (!target?.closest("[hidden]")) return
      flushSync(() => setFilters(noFilters))
      target.scrollIntoView()
    }
    window.addEventListener("hashchange", revealTarget)
    return () => window.removeEventListener("hashchange", revealTarget)
  }, [])

  const setFilter = (key: keyof Filters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }))
  const clearFilters = () => setFilters(noFilters)

  return { filters, setFilter, clearFilters }
}

const subscribeNever = () => () => {}

/** False in the server render and before hydration, true once React runs here. */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  )
}
