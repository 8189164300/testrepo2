'use client'
// DEV-ONLY. The studio embeds this app in a cross-site iframe through the
// Cloudflare-proxied masked host (preview-<id>.mango9.app). Next 16.2 + React
// 19.2 dev hydration blocks on the HMR/debug-channel WebSocket, and that socket
// fails through Cloudflare inside a partitioned third-party iframe
// (vercel/next.js#91770 & #94075) -> the page never hydrates and looks unstyled.
// Reroute ONLY the HMR socket to the machine's DIRECT Fly origin (bypassing
// Cloudflare) so the debug channel completes and hydration proceeds; the
// document itself stays masked. The Fly app name is read from the machine env
// at render time, so this works on any seeded machine. Renders nothing in
// production.
//
// The patch is emitted through `useServerInsertedHTML` (NOT a React <script>
// element). React 19 warns "Encountered a script tag while rendering..." for
// any <script> a component renders on the client, and that warning both spams
// the user's console and gets forwarded to chat as if it were their bug.
// useServerInsertedHTML injects the script into the SSR stream OUTSIDE the
// React tree, so it runs before hydration (as before) and React never sees a
// script element to warn about.
//
// PLATFORM-OWNED: this file is refreshed from the golden image on version
// bumps (see the image entrypoint). Do not edit or remove its usage in
// app/layout.tsx.
import { useServerInsertedHTML } from 'next/navigation'

const FLY_APP = process.env.NODE_ENV !== 'production' ? process.env.FLY_APP_NAME || '' : ''

const JS = FLY_APP
  ? "(function(){try{if(typeof window==='undefined'||window.__m9_ws_patched)return;var FLY='" +
    FLY_APP +
    ".fly.dev';var N=window.WebSocket;if(!N)return;class P extends N{constructor(u,p){try{if(typeof u==='string'&&u.indexOf('/_next/hmr')!==-1){u=u.replace(/^wss?:\\/\\/[^\\/]+/,'wss://'+FLY);}}catch(e){}super(u,p);}}window.WebSocket=P;window.__m9_ws_patched=1;}catch(e){}})();"
  : ''

export default function HmrShim() {
  useServerInsertedHTML(() => (JS ? <script dangerouslySetInnerHTML={{ __html: JS }} /> : null))
  return null
}
