export interface RunPageProps {
  params: Promise<{ setId: string; city: string }>
  searchParams: Promise<{ pid?: string | string[] }>
}
