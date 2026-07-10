// Email via Gmail / Google Workspace SMTP using an App Password.
// Set GMAIL_USER + GMAIL_APP_PASSWORD (Integrations panel → Gmail).
// For higher volume prefer Resend (lib/integrations/resend).
import nodemailer from 'nodemailer'

const user = process.env.GMAIL_USER || ''
const pass = process.env.GMAIL_APP_PASSWORD || ''

export const gmailConfigured = !!(user && pass)

export const gmailTransport = gmailConfigured
  ? nodemailer.createTransport({ service: 'gmail', auth: { user, pass } })
  : null

export async function sendGmail(opts: {
  to: string | string[]
  subject: string
  html?: string
  text?: string
  from?: string
}) {
  if (!gmailTransport) throw new Error('Gmail is not configured (GMAIL_USER / GMAIL_APP_PASSWORD)')
  return gmailTransport.sendMail({ from: opts.from || user, ...opts })
}
