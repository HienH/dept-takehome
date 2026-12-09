/** Runs `worker` over `items`, at most `limit` at a time. */
export function runPool<T>(
  _items: T[],
  _limit: number,
  _worker: (item: T) => Promise<void>,
): Promise<void> {
  throw new Error("not implemented")
}
