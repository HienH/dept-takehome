import { useSyncExternalStore } from "react"

const subscribeNever = () => () => {}

/** False in the server render and before hydration, true once React runs here. */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  )
}
