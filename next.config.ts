import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Stop `next dev` writing an AGENTS.md into the repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The local screens' old home; the home page now shows the question sets.
  redirects: () =>
    Promise.resolve([
      { source: "/audits", destination: "/", permanent: false },
    ]),
}

export default nextConfig
