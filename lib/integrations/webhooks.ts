// Generic signed webhooks (send & receive).
// Set WEBHOOK_SIGNING_SECRET (Integrations panel → Webhooks).
// Use verifySignature() in an inbound route before trusting the payload, and
// signPayload() to sign outbound requests.
import crypto from 'crypto'

const SECRET = process.env.WEBHOOK_SIGNING_SECRET || ''

export const webhooksConfigured = !!SECRET

export function signPayload(body: string): string {
  if (!SECRET) throw new Error('WEBHOOK_SIGNING_SECRET is not set')
  return crypto.createHmac('sha256', SECRET).update(body).digest('hex')
}

/** Constant-time check of an incoming HMAC-SHA256 hex signature. */
export function verifySignature(body: string, signature: string): boolean {
  if (!SECRET || !signature) return false
  const expected = crypto.createHmac('sha256', SECRET).update(body).digest('hex')
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  } catch {
    return false
  }
}
