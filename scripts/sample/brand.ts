import {
  auditSlugOf,
  type BrandSettings,
  type City,
} from "../../src/shared/domain"

/** A chain of opticians that does not exist, on made-up `.example` sites. */
export const sampleBrand = {
  brand: "Clearsight Opticians",
  brandSpellings: ["clearsight", "clear sight"],
  brandDomains: ["clearsight-opticians.example"],
  bookingUrlPatterns: ["clearsight-opticians.example/book"],
  // The other fictional chains the sample answers name.
  knownBusinessNames: [
    "northlight eyecare",
    "harbour vision",
    "meridian optical",
  ],
  service: "eye test",
} satisfies BrandSettings

/** The sample's folder: data/audits/clearsight-opticians-eye-test/ */
export const sampleAuditSlug = auditSlugOf(sampleBrand)

/** London as `npm run city-add` saves it from DataForSEO's locations list. */
export const sampleCity: City = {
  name: "London",
  country: "GB",
  region: "London",
  timezone: "Europe/London",
  dataForSeoLocationCode: 1006886,
  languageCode: "en",
}

/** The fictional businesses every sample answer talks about. */
export const businesses = {
  clearsight: {
    name: sampleBrand.brand,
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
