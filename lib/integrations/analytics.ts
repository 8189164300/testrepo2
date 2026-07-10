'use client'
// Product analytics. Configured by the Integrations panel.
// PostHog: NEXT_PUBLIC_POSTHOG_KEY / NEXT_PUBLIC_POSTHOG_HOST.
// Plausible: add <script defer data-domain={NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
//            src="https://plausible.io/js/script.js" /> in app/layout.tsx.
import posthog from 'posthog-js'

let started = false

/** Initialise PostHog once on the client (no-op if no key configured). */
export function initAnalytics() {
  if (started || typeof window === 'undefined') return
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (!key) return
  started = true
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
    capture_pageview: true,
  })
}

export { posthog }
