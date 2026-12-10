/** A page's search param as one string: the first when repeated, undefined when absent. */
export function searchParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value
}
