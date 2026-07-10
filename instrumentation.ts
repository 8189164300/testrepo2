/**
 * Server startup hook (Next.js runs register() once per server boot — including
 * every autostop/wake and restart, so this doubles as the wake re-warm).
 *
 * We kick off the database warm in the BACKGROUND and never await it: the server
 * must start accepting traffic immediately, and public/marketing pages carry zero
 * database code so they paint instantly. The first real query then hits an
 * already-initialised driver instead of paying cold-start cost on the user's click.
 *
 * Honest state: we publish the warm result on globalThis so /api/ready can report
 * ready | warming | absent without ever opening a connection itself. In production
 * with no DATABASE_URL, getDb() throws by design → state "absent" (UI-only mode).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const g = globalThis as unknown as { __m9dbState?: 'warming' | 'ready' | 'absent' }
  g.__m9dbState = 'warming'
  try {
    const { getDb } = await import('./lib/db')
    // Fire-and-forget — do NOT await; warming must not delay first paint.
    void getDb()
      .then(() => {
        g.__m9dbState = 'ready'
      })
      .catch(() => {
        g.__m9dbState = 'absent'
      })
  } catch {
    g.__m9dbState = 'absent'
  }
}
