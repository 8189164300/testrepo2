// Centralized logging via Logtail (Better Stack).
// Set LOGTAIL_SOURCE_TOKEN (Integrations panel → Logtail).
import { Logtail } from '@logtail/node'

const token = process.env.LOGTAIL_SOURCE_TOKEN || ''

export const logtailConfigured = !!token

export const logtail = token ? new Logtail(token) : null

/** Log + flush a single line; no-op when Logtail isn't configured. */
export async function logLine(
  level: 'info' | 'warn' | 'error',
  message: string,
  meta?: Record<string, unknown>,
) {
  if (!logtail) return
  await logtail[level](message, meta)
  await logtail.flush()
}
