// SMS via Twilio. Configured by the Integrations panel — reads
// TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM_NUMBER from the env.
import twilio from 'twilio'

const sid = process.env.TWILIO_ACCOUNT_SID || ''
const token = process.env.TWILIO_AUTH_TOKEN || ''
export const TWILIO_FROM_NUMBER = process.env.TWILIO_FROM_NUMBER || ''

export const twilioClient = sid && token ? twilio(sid, token) : null

/** Send an SMS. Throws if Twilio is not configured. */
export async function sendSms(to: string, body: string, from?: string) {
  if (!twilioClient) throw new Error('Twilio is not configured')
  return twilioClient.messages.create({ to, from: from || TWILIO_FROM_NUMBER, body })
}
