// Background jobs / cron via Inngest. Configured by the Mango9 Integrations
// panel. Inngest holds schedules externally and calls /api/inngest over HTTP,
// which wakes the machine exactly when work is due — NEVER use setInterval or
// node-cron here, the machine suspends when idle and the timer would die.
import { Inngest } from 'inngest'

export const inngest = new Inngest({ id: 'app' })
