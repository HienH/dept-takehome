export interface AddCityPageProps {
  params: Promise<{ setId: string }>
  searchParams: Promise<{
    location?: string | string[]
    step?: string | string[]
  }>
}
