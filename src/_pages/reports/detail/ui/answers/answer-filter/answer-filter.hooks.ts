import { useEffect, useState } from "react"
import { flushSync } from "react-dom"
import { noFilters } from "./filters"
import type { Filters } from "./filters"

/**
 * The filter state. When the URL names an answer (on load, or through a
 * same-page link such as a plan's evidence), that answer opens and comes into
 * view; if the filters hide it, they clear first so the link always lands.
 */
export function useAnswerFilters() {
  const [filters, setFilters] = useState(noFilters)

  useEffect(() => {
    const reveal = () =>
      revealLinkedAnswer(() => flushSync(() => setFilters(noFilters)))
    reveal()
    window.addEventListener("hashchange", reveal)
    return () => window.removeEventListener("hashchange", reveal)
  }, [])

  const setFilter = (key: keyof Filters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }))
  const clearFilters = () => setFilters(noFilters)

  return { filters, setFilter, clearFilters }
}

/** Opens the answer the URL hash names and scrolls to it. */
function revealLinkedAnswer(clearFilters: () => void) {
  const id = decodeURIComponent(window.location.hash.slice(1))
  const target = id ? document.getElementById(id) : null
  if (!(target instanceof HTMLDetailsElement)) return
  if (target.closest("[hidden]")) clearFilters()
  target.open = true
  target.scrollIntoView()
}
