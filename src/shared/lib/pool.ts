/**
 * Runs `worker` over `items`, at most `limit` at a time. After the first
 * error no new item starts; once running items settle, that error is rethrown.
 */
export async function runPool<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>,
): Promise<void> {
  if (limit < 1) throw new Error(`limit must be at least 1, got ${limit}`)
  // One iterator shared by every lane, so each item is taken exactly once.
  const queue = items.values()
  const errors: unknown[] = []
  async function lane() {
    for (const item of queue) {
      if (errors.length > 0) return
      try {
        await worker(item)
      } catch (error) {
        errors.push(error)
      }
    }
  }
  const laneCount = Math.min(limit, items.length)
  await Promise.all(Array.from({ length: laneCount }, lane))
  if (errors.length > 0) throw errors[0]
}
