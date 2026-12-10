export interface AppCheckPageProps {
  params: Promise<{ audit: string; city: string; date: string }>
  searchParams: Promise<{ saved?: string | string[] }>
}
