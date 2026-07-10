// Payments via Stripe. Configured by the Integrations panel — reads
// STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET / NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
// from the environment (never hardcode keys). Webhook handler lives at
// app/api/webhooks/stripe/route.ts.
import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '')
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || ''
export const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''

export function stripeConfigured(): boolean {
  return !!process.env.STRIPE_SECRET_KEY
}
