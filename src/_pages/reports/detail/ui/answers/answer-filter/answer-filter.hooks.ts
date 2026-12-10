import { useEffect, useState } from "react"
import { flushSync } from "react-dom"
import { noFilters } from "./filters"
import type { Filters } from "./filters"

const answerLinkSelector = 'a[href^="#answer-"]'

/**
 * The filter state. When the URL names an answer (on load, or after the hash
 * changes) or a same-page link to an answer is clicked (a plan's evidence,
 * say, even when the hash already names it), that answer opens and comes into
 * view; if the filters hide it, they clear first so the link always lands.
 */
export function useAnswerFilters() {
  const [filters, setFilters] = useState(noFilters)

  useEffect(() => {
    const clearFilters = () => flushSync(() => setFilters(noFilters))
    const revealFromHash = () =>
      revealAnswer(window.location.hash.slice(1), clearFilters)
    const revealFromLink = (event: MouseEvent) => {
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>(answerLinkSelector)
          : null
      if (link) revealAnswer(link.hash.slice(1), clearFilters)
    }

    revealFromHash()
    window.addEventListener("hashchange", revealFromHash)
    document.addEventListener("click", revealFromLink)
    return () => {
      window.removeEventListener("hashchange", revealFromHash)
      document.removeEventListener("click", revealFromLink)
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
