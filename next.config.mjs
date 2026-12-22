/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  // PostHog reverse proxy (see lib/analytics/client.ts). PostHog API paths use trailing slashes.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      // Accounts are created by an admin; the self-service signup page is gone (#304).
      { source: "/signup", destination: "/signin", permanent: true },
    ]
  },
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/array/:path*", destination: "https://us-assets.i.posthog.com/array/:path*" },
      { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
    ]
  },
  // Loaded with Node's own require instead of being bundled: its unzipper
  // dependency has an optional S3 feature, and bundling fails looking for the
  // AWS SDK that feature needs.
  serverExternalPackages: ["exceljs"],
  logging: {
    browserToTerminal: true,
  },
  experimental: {
    // `next dev` checks npm security advisories and nudges coding agents to upgrade.
    agentUpgrade: "security",
  },
  images: {
    minimumCacheTTL: 7776000, // cache for 90 days
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.brandfetch.io",
      },
    ],
  },
}

export default nextConfig
