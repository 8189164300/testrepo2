// Auth/data via Supabase. Configured by the Integrations panel.
// Cookie-based SSR sessions (stateless, suspend-safe). Reads
// NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY from the env.
import { createBrowserClient, createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

/** Client-side Supabase client (browser components). */
export function supabaseBrowser() {
  return createBrowserClient(url, anon)
}

/** Server-side Supabase client (server components / route handlers). */
export async function supabaseServer() {
  const store = await cookies()
  return createServerClient(url, anon, {
    cookies: {
      getAll() {
        return store.getAll()
      },
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options))
        } catch {
          // called from a Server Component — safe to ignore when middleware refreshes sessions
        }
      },
    },
  })
}
