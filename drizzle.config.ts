import type { Config } from 'drizzle-kit'

/**
 * Drizzle Kit config: generate migrations from lib/schema.ts into ./drizzle.
 * The dialect is Postgres for BOTH environments (PGlite in dev, your managed
 * Postgres in prod), so a single set of migrations applies everywhere.
 *
 *   pnpm db:generate   # create a migration from schema changes
 *   pnpm db:migrate    # apply pending migrations to the target database
 */
export default {
  schema: './lib/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
} satisfies Config
