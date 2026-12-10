import { useEffect, useState } from "react"
import { flushSync } from "react-dom"
import { questionParam } from "../../../lib/answer-anchor"
import { noFilters } from "./filters"
import type { Filters } from "./filters"

/**
 * The filter state. A `?question=<id>` link from another tab opens the list
 * filtered to that question. When the URL names an answer (on load, or after
 * the hash changes), that answer opens and comes into view; if the filters
 * hide it, they clear first so the link always lands.
 */
export function useAnswerFilters() {
  const [filters, setFilters] = useState(noFilters)

  useEffect(() => {
    const clearFilters = () => flushSync(() => setFilters(noFilters))
    const revealFromHash = () =>
      revealAnswer(window.location.hash.slice(1), clearFilters)

    const filterFromQuery = () => {
      const questionId = new URLSearchParams(window.location.search).get(
        questionParam,
      )
      if (questionId) setFilters({ ...noFilters, questionId })
    }

    filterFromQuery()
    revealFromHash()
    window.addEventListener("hashchange", revealFromHash)
    return () => {
      window.removeEventListener("hashchange", revealFromHash)
    }
  }, [])

  const setFilter = (key: keyof Filters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }))
  const clearFilters = () => setFilters(noFilters)

  return { filters, setFilter, clearFilters }
}

/** Opens the answer with this anchor id and scrolls to it. */
function revealAnswer(id: string, clearFilters: () => void) {
  const target = id ? document.getElementById(decodeURIComponent(id)) : null
  if (!(target instanceof HTMLDetailsElement)) return
  if (target.closest("[hidden]")) clearFilters()
  target.open = true
  target.scrollIntoView()
}
