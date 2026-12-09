import type { AuditNames } from "@/shared/domain"

/** "Clearsight Opticians, eye test in London": the page heading and title. */
export function reportTitle({ brand, service, city }: AuditNames): string {
  return `${brand}, ${service} in ${city}`
}
