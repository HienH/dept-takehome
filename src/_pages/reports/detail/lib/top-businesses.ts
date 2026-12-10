/** A business and how many counted answers it got at one step. */
export interface Ranked {
  name: string
  count: number
}

/** The businesses below the top, folded into one line. */
export interface Others {
  businesses: number
  fewest: number
  most: number
}

export interface TopBusinesses {
  /** The top `limit`, most first, plus the brand when it ranks lower. */
  shown: Ranked[]
  /** Null when none are left. */
  others: Others | null
}

/** Ranks the rows, keeps the top `limit` and the brand, and folds the rest. */
export function topBusinesses(
  rows: Ranked[],
  brand: string,
  limit: number,
): TopBusinesses {
  const ranked = rows.toSorted((a, b) => b.count - a.count)
  const top = ranked.slice(0, limit)
  const brandRow = ranked.find(({ name }) => name === brand)
  const shown = brandRow && !top.includes(brandRow) ? [...top, brandRow] : top
  const rest = ranked.filter((row) => !shown.includes(row))
  const counts = rest.map(({ count }) => count)
  return {
    shown,
    others:
      rest.length === 0
        ? null
        : {
            businesses: rest.length,
            fewest: Math.min(...counts),
            most: Math.max(...counts),
          },
  }
}
