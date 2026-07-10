// Redis / KV via Upstash. Configured by the Integrations panel.
// HTTP-based (suspend-safe) — reads UPSTASH_REDIS_REST_URL /
// UPSTASH_REDIS_REST_TOKEN from the env.
import { Redis } from '@upstash/redis'

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
})
