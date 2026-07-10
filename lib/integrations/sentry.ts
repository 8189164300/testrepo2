// Error tracking via Sentry.
// Set NEXT_PUBLIC_SENTRY_DSN (Integrations panel → Sentry). For full auto
// instrumentation add the standard sentry.*.config files; this helper lets you
// capture errors manually anywhere in server or client code.
import * as Sentry from '@sentry/nextjs'

export const sentryConfigured = !!process.env.NEXT_PUBLIC_SENTRY_DSN

export { Sentry }

export function captureError(err: unknown, context?: Record<string, unknown>) {
  if (!sentryConfigured) return
  Sentry.captureException(err, context ? { extra: context } : undefined)
}
