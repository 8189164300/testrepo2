// AI via OpenAI. Configured by the Integrations panel — reads
// OPENAI_API_KEY from the env (never hardcode keys).
import OpenAI from 'openai'

export const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || '' })

export function openaiConfigured(): boolean {
  return !!process.env.OPENAI_API_KEY
}
