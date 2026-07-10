// Email via Resend. Configured by the Integrations panel — reads
// RESEND_API_KEY and MAIL_FROM from the environment (never hardcode keys).
import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY || '')
export const MAIL_FROM = process.env.MAIL_FROM || 'onboarding@resend.dev'

export type SendEmailInput = {
  to: string | string[]
  subject: string
  html?: string
  text?: string
  from?: string
  replyTo?: string
}

/** Send a transactional email. Throws if RESEND_API_KEY is missing. */
export async function sendEmail(input: SendEmailInput) {
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not set')
  return resend.emails.send({
    from: input.from || MAIL_FROM,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
    replyTo: input.replyTo,
  } as Parameters<typeof resend.emails.send>[0])
}
