/** The route segment of /audits/sets/[setId]. */
export interface SetParams {
  setId: string
}

export interface SetRouteProps {
  params: Promise<SetParams>
}
