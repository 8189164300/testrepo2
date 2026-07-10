export const dynamic = 'force-dynamic'

// Readiness probe — the dynamic companion to the static liveness probe at
// /api/health. Reports whether the background database warm (see
// instrumentation.ts) has finished so a proxy/monitor can gate traffic:
//   { db: "warming" } → boot in progress, hold or show the spinning-up shell
//   { db: "ready" }   → database initialised, safe to send data-backed traffic
//   { db: "absent" }  → no database connected (UI-only mode) — still serviceable
// This handler NEVER opens a database connection itself; it only reads the flag.
export function GET() {
  const state = (globalThis as unknown as { __m9dbState?: string }).__m9dbState || 'warming'
  return Response.json({ ok: true, db: state, ts: new Date().toISOString() })
}
