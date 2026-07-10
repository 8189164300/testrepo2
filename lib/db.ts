/**
 * Database access — ONE abstraction (Drizzle) over two drivers, chosen by env:
 *
 *   • Development  → PGlite (embedded Postgres, a file on the dev volume). Zero
 *     setup, real Postgres semantics. Auto-applies migrations + seeds demo data.
 *   • Production   → your managed Postgres (Neon / Supabase) via DATABASE_URL.
 *
 * Same schema + same queries in both — publishing swaps the DRIVER, not your
 * code. Import `getDb()` wherever you query (it is an async singleton), or use
 * the higher-level helpers in `lib/store.ts`.
 *
 * IMPORTANT: in production we FAIL CLOSED — if there is no DATABASE_URL we throw
 * instead of silently using an ephemeral local store (which would lose data on
 * a stateless/scaled deploy). Connect a database before publishing.
 *
 * Dev migrations FAIL LOUD: if a migration exists and cannot apply, getDb()
 * throws (every request surfaces the error) instead of silently serving the
 * old schema — a page querying a table that "should" exist but doesn't is a
 * worse failure than a visible one. No migrations yet (fresh scaffold) is the
 * only quiet case: the server warns and serves with an empty schema.
 */
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres'
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type { PgliteDatabase } from 'drizzle-orm/pglite'
import * as schema from './schema'

export type DB = NodePgDatabase<typeof schema> | PgliteDatabase<typeof schema>

const IS_PROD = process.env.PRODUCTION === '1' || process.env.NODE_ENV === 'production'
const DATABASE_URL = process.env.DATABASE_URL || ''

declare global {
  // eslint-disable-next-line no-var
  var __m9db: Promise<DB> | undefined
}

async function initProd(): Promise<DB> {
  const { Pool } = await import('pg')
  const pool = new Pool({ connectionString: DATABASE_URL, max: 5 })
  return drizzlePg(pool, { schema })
}

async function initDev(): Promise<DB> {
  // PGlite + its Drizzle bindings are dev-only. Dynamic import keeps the ~24MB
  // WASM engine out of the production build trace entirely.
  const { PGlite } = await import('@electric-sql/pglite')
  const { drizzle } = await import('drizzle-orm/pglite')
  const { migrate } = await import('drizzle-orm/pglite/migrator')

  // The dev DB file lives OUTSIDE the app tree (default /data/devdb) so it is
  // never bundled into a production deploy and survives dev machine restarts.
  const dir = process.env.M9_DEV_DB_PATH || '/data/devdb/app'
  const client = new PGlite(dir)
  const db = drizzle(client, { schema }) as PgliteDatabase<typeof schema>

  // ONE computed base feeds both the journal existence check and the migrator,
  // so the two can never disagree about where migrations live. drizzle-kit
  // writes ./drizzle relative to the app root (= the dev server's cwd).
  const migrationsFolder = './drizzle'
  let hasJournal = true
  try {
    const { existsSync } = await import('node:fs')
    const { join } = await import('node:path')
    hasJournal = existsSync(join(process.cwd(), migrationsFolder, 'meta', '_journal.json'))
  } catch {
    // Can't determine → attempt the migration and let a real failure be loud.
    // The quiet branch is never the default when unsure.
    hasJournal = true
  }

  if (!hasJournal) {
    console.warn(
      `[m9db] no migrations yet (${process.cwd()}/drizzle/meta/_journal.json not found) — ` +
        'serving with an empty schema. Define tables in lib/schema.ts, run `pnpm db:generate`, ' +
        'then restart the server to apply.',
    )
  } else {
    try {
      await migrate(db, { migrationsFolder })
    } catch (e) {
      // LOUD: rethrow with an actionable message. getDb() caches this rejected
      // promise, so every request surfaces it (dev overlay + dev.log) until the
      // migration is fixed — never serve a stale schema silently.
      throw new Error(
        '[m9db] dev migration FAILED — refusing to serve with a stale schema. ' +
          'Fix the SQL in ./drizzle (or regenerate it: correct lib/schema.ts, delete the bad ' +
          'migration file and its meta/ entry, run `pnpm db:generate`), then restart the server. ' +
          `Underlying error: ${(e as Error).message}`,
      )
    }
  }

  try {
    const { seedDev } = await import('./seed')
    await seedDev(db)
  } catch (e) {
    console.warn('[m9db] dev seed skipped:', (e as Error).message)
  }
  return db
}

/** Get the shared database handle (async singleton). */
export function getDb(): Promise<DB> {
  if (IS_PROD) {
    if (!DATABASE_URL) {
      throw new Error(
        '[m9db] DATABASE_URL is required in production. Connect a database ' +
          '(Neon / Supabase) before publishing — the app will not fall back to ' +
          'a local store in production.',
      )
    }
    if (!global.__m9db) global.__m9db = initProd()
    return global.__m9db
  }
  if (!global.__m9db) global.__m9db = initDev()
  return global.__m9db
}
