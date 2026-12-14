import { main } from "./cli"
import { checkKeys } from "./key-checks"

/** `npm run keys`: every key present and working, one free call each. */
await main(checkKeys)
