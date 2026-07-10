// Absolute base URL for canonical / OpenGraph / sitemap links, provided by the
// host environment at publish time. Falls back to localhost during development.
export const metadataBase = new URL(process.env.M9_PUBLIC_URL || 'http://localhost:3000')
