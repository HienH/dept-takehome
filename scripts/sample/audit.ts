import {
  auditForCity,
  type AuditConfig,
  type CityRef,
} from "../../src/shared/domain"
import { readCity, readSet } from "../../src/shared/store/sets"
import { auditSlug, brand } from "../cli"

/** London with the imported first set, until the sample gets its own set. */
const audit = auditForCity(
  brand,
  readCity({ auditSlug, city: "london" }),
  readSet(auditSlug, "2026-12-10"),
)

/** The sample's folder: data/audits/clearsight-eye-test/london/ */
export const sampleCityRef: CityRef = {
  auditSlug: "clearsight-eye-test",
  city: "london",
}

/** The fictional businesses every sample answer talks about. */
export const businesses = {
  clearsight: {
    name: "Clearsight Opticians",
    site: "https://www.clearsight-opticians.example",
    phone: "020 7946 0182",
  },
  northlight: {
    name: "Northlight Eyecare",
    site: "https://www.northlight-eyecare.example",
  },
  harbour: {
    name: "Harbour Vision",
    site: "https://www.harbourvision.example",
  },
  meridian: {
    name: "Meridian Optical",
    site: "https://www.meridian-optical.example",
  },
}

/**
 * A fictional brand on the real London eye test keyword set: the service, the
 * city, the keyword groups and the left-out keywords are the demo audit's, so
 * the sample shows real London search volumes. Children's eye tests are a
 * second must win, so the report shows more than one.
 */
export const sampleAudit = {
  ...audit,
  keywordGroups: audit.keywordGroups.map((group) =>
    group.id === "childrens-eye-test" ? { ...group, mustWin: true } : group,
  ),
  brand: businesses.clearsight.name,
  brandSpellings: ["clearsight", "clear sight"],
  brandDomains: ["clearsight-opticians.example"],
  bookingUrlPatterns: ["clearsight-opticians.example/book"],
  knownBusinessNames: [
    "northlight eyecare",
    "harbour vision",
    "meridian optical",
  ],
} satisfies AuditConfig
