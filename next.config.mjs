/** @type {import('next').NextConfig} */
const staticExport = Boolean(process.env.M9_STATIC_EXPORT)

const nextConfig = {
  // Allow the app preview origins so `next dev` does not block cross-origin
  // /_next assets + HMR (otherwise styles / hot-reload silently break in the
  // preview). Keep the `allowedDevOrigins: [` bracket intact — the image build
  // appends more preview origins to this array at bake time.
  allowedDevOrigins: ['*.fly.dev', '*.fly.io', 'mango9.dev', 'mango9.app', 'mango9.io', 'mango9.com', '*.mango9.dev', '*.dev.mango9.dev', '*.mango9.app', '*.mango9.io', '*.mango9.com', 'localhost', '127.0.0.1'],
  // Never show Next's on-screen dev indicator. Build/runtime errors are still
  // surfaced by Next (as an overlay) — an injected bridge hides that overlay on the
  // app and routes the error text to the studio's Problems console instead.
  devIndicators: false,
  // Hardening: no browser source maps (smaller output, no source leak to
  // clients) and drop the X-Powered-By header.
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  // Never let a type error block a build/publish. Vibe-coded apps routinely carry
  // transient TS errors that must not fail a deploy, and skipping the type pass
  // also cuts the static-export build from minutes to seconds. (ESLint is not a
  // valid next.config key in Next 16 and is a no-op at build time.)
  typescript: { ignoreBuildErrors: true },
  // Dynamic apps run as a Node server (standalone). When the publish classifier
  // probes for static hosting it sets M9_STATIC_EXPORT=1 → Next emits a fully
  // static `out/` tree instead (served from R2/Cloudflare, zero compute). Images
  // are unoptimized in export mode since there's no server to optimize them.
  ...(staticExport ? { output: 'export', images: { unoptimized: true } } : { output: 'standalone' }),
}

export default nextConfig
