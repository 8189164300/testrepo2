// Voice AI via Vapi. Configured by the Integrations panel — reads
// VAPI_API_KEY (server) from the env. For browser voice widgets use the web SDK
// "@vapi-ai/web" with NEXT_PUBLIC_VAPI_PUBLIC_KEY.
import { VapiClient } from '@vapi-ai/server-sdk'

export const vapi = new VapiClient({ token: process.env.VAPI_API_KEY || '' })
export const VAPI_ASSISTANT_ID = process.env.VAPI_ASSISTANT_ID || ''

export function vapiConfigured(): boolean {
  return !!process.env.VAPI_API_KEY
}
