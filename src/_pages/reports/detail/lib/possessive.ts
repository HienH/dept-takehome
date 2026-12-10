/** "Clearsight Opticians’" for a name ending in s, "Northlight Eyecare’s" otherwise. */
export function possessive(name: string): string {
  return name.endsWith("s") ? `${name}’` : `${name}’s`
}
