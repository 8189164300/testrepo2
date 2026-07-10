import type { PgliteDatabase } from 'drizzle-orm/pglite'
import type * as schema from './schema'
import { contacts } from './schema'

export async function seedDev(db: PgliteDatabase<typeof schema>) {
  const existing = await db.select().from(contacts).limit(1)
  if (existing.length > 0) return
  await db.insert(contacts).values([
    { name: 'Ava Thompson', email: 'ava@brightleaf.co', phone: '(415) 555-0132', company: 'Brightleaf Studio', stage: 'lead', value: 4200, source: 'Event', notes: 'Met at a design conference, interested in a rebrand.' },
    { name: 'Marcus Reyes', email: 'marcus@northbay.io', phone: '(206) 555-0198', company: 'Northbay Logistics', stage: 'contacted', value: 8800, source: 'Cold Outreach', notes: 'Sent intro email, waiting on reply.' },
    { name: 'Priya Nair', email: 'priya@lumen-health.com', phone: '(312) 555-0176', company: 'Lumen Health', stage: 'contacted', value: 15000, source: 'Website', notes: 'Call scheduled for next week.' },
    { name: 'Jonah Fields', email: 'jonah@fieldsfarm.com', phone: '(503) 555-0140', company: 'Fields Family Farm', stage: 'qualified', value: 3200, source: 'Referral', notes: 'Budget confirmed, drafting proposal.' },
    { name: 'Elena Cho', email: 'elena@choworks.dev', phone: '(650) 555-0121', company: 'Choworks', stage: 'qualified', value: 12500, source: 'Social Media', notes: 'Very engaged, comparing two proposals.' },
    { name: 'Diego Alvarez', email: 'diego@sunridge.com', phone: '(720) 555-0184', company: 'Sunridge Realty', stage: 'won', value: 9600, source: 'Referral', notes: 'Signed last month, onboarding complete.' },
    { name: 'Hannah Kim', email: 'hannah@kimandco.com', phone: '(917) 555-0155', company: 'Kim & Co', stage: 'won', value: 21000, source: 'Referral', notes: 'Great client, referral source.' },
    { name: 'Tom Walsh', email: 'tom@walshbuilders.com', phone: '(212) 555-0163', company: 'Walsh Builders', stage: 'lost', value: 5000, source: 'Website', notes: 'Went with a competitor on price.' },
  ])
}
