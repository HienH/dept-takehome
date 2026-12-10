export interface AddCityPageProps {
  params: Promise<{ setId: string }>
  /** `city`: the city just added, at its volumes and run step. */
  searchParams: Promise<{ city?: string | string[] }>
}
