// Slack notifications via an Incoming Webhook.
// Set SLACK_WEBHOOK_URL (Integrations panel → Slack). No SDK needed.
const WEBHOOK = process.env.SLACK_WEBHOOK_URL || ''

export const slackConfigured = !!WEBHOOK

/** Post a message to the configured Slack channel. Returns true on success. */
export async function sendSlack(text: string, blocks?: unknown[]): Promise<boolean> {
  if (!WEBHOOK) throw new Error('SLACK_WEBHOOK_URL is not set')
  const res = await fetch(WEBHOOK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(blocks ? { text, blocks } : { text }),
  })
  return res.ok
}
