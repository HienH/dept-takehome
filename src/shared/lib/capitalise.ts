/** Saved text is lower case; a value shown on its own starts with a capital. */
export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
