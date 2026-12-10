/** The field's own hint id, when it has a hint, plus any other describing ids. */
export function describedByIds(
  hintId: string | null,
  others: string | undefined,
): string | undefined {
  return [hintId, others].filter(Boolean).join(" ") || undefined
}
