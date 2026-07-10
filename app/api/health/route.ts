export const dynamic = 'force-static'

// Liveness probe. 200 = the app is up. Stateless by default: no database check
// here, so the app stays static-export eligible and boots UI-first with no DB.
// A project that connects a database can add its own readiness check.
export function GET() {
  return Response.json({ ok: true, ts: new Date(0).toISOString() })
}
