export interface NewSetPageProps {
  searchParams: Promise<{
    location?: string | string[]
    seeds?: string | string[]
    step?: string | string[]
  }>
}
