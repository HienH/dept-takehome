/**
 * Runs `worker` over `items`, at most `limit` at a time. The first error
 * rejects the pool and stops new items from starting.
 */
export async function runPool<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>,
): Promise<void> {
  // One iterator shared by every lane, so each item is taken exactly once.
  const queue = items.values()
  let stopped = false
  async function lane() {
    for (const item of queue) {
      if (stopped) return
      try {
        await worker(item)
      } catch (error) {
        stopped = true
        throw error
      }
    }
  }
  const laneCount = Math.min(limit, items.length)
  await Promise.all(Array.from({ length: laneCount }, lane))
}
