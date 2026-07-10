// Client-safe shared constants — no db/store imports here, ever.

export const STAGES = [
  { key: 'lead', label: 'New Lead' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'qualified', label: 'Qualified' },
  { key: 'won', label: 'Won' },
  { key: 'lost', label: 'Lost' },
]

export type StageKey = (typeof STAGES)[number]['key']

export const LEAD_SOURCES = [
  'Referral',
  'Website',
  'Cold Outreach',
  'Event',
  'Social Media',
  'Other',
]
