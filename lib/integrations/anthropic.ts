// AI via Anthropic (Claude). Configured by the Integrations panel —
// reads ANTHROPIC_API_KEY from the env (never hardcode keys).
import Anthropic from '@anthropic-ai/sdk'

export const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY || '' })

export function anthropicConfigured(): boolean {
  return !!process.env.ANTHROPIC_API_KEY
}
