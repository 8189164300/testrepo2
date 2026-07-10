'use client'

/**
 * ClientOnly — mounted gate for browser-dependent UI.
 *
 * Use this to wrap UI that CANNOT render identically on server and client
 * (reads window/localStorage/cookies/viewport, shows locale-formatted dates,
 * random values, etc.). It renders `fallback` (default: nothing) on the
 * server and on the client's first paint, then the real children after mount
 * — so the server HTML and the hydration pass always match.
 *
 * WARNING: use for browser-dependent UI only; do NOT wrap entire pages —
 * that turns off server rendering for everything inside and hurts first
 * paint. Wrap the smallest divergent part.
 *
 * EXAMPLE (in a page or component; adjust the relative path):
 *   import ClientOnly from '../components/client-only'
 *
 *   <ClientOnly fallback={<span className="text-muted-foreground">…</span>}>
 *     <LocalTimeClock />
 *   </ClientOnly>
 */

import { useEffect, useState, type ReactNode } from 'react'

export default function ClientOnly({
  children,
  fallback = null,
}: {
  children: ReactNode
  fallback?: ReactNode
}) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return <>{mounted ? children : fallback}</>
}
