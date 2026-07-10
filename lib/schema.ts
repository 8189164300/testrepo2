/**
 * Database schema — the SINGLE SOURCE OF TRUTH for your app's data model.
 *
 * Edit this file to add tables/columns. Migrations are generated from it
 * (`pnpm db:generate`) and applied to the development database (PGlite)
 * automatically on server restart, and to your production database at publish
 * time. The dialect is Postgres in BOTH environments (PGlite embedded in dev,
 * your managed Postgres — Neon/Supabase — in prod), so dev and prod behave
 * identically.
 *
 * There are no tables yet. Define your own below, then run `pnpm db:generate`
 * and restart the server to apply. Keep schema changes ADDITIVE (add tables/
 * columns; avoid renames) so migration generation never needs an interactive
 * prompt.
 *
 * EXAMPLE ONLY — do not uncomment; define your own tables below following
 * this pattern (schema here → data access in lib/store.ts → demo rows in
 * lib/seed.ts):
 *
 *   import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'
 *
 *   export const items = pgTable('items', {
 *     id: serial('id').primaryKey(),
 *     title: text('title').notNull(),
 *     note: text('note'),
 *     createdAt: timestamp('created_at').defaultNow().notNull(),
 *   })
 *
 *   export type Item = typeof items.$inferSelect
 *   export type NewItem = typeof items.$inferInsert
 */

import { pgTable, serial, text, integer, timestamp } from 'drizzle-orm/pg-core'

// A single contacts table doubles as the pipeline: `stage` is the kanban
// column a contact currently sits in.
export const contacts = pgTable('contacts', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email'),
  phone: text('phone'),
  company: text('company'),
  stage: text('stage').notNull().default('lead'),
  value: integer('value'),
  source: text('source'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export type Contact = typeof contacts.$inferSelect
export type NewContact = typeof contacts.$inferInsert
