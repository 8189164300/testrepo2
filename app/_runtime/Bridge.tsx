'use client'
import { useEffect } from 'react'

// mango9 studio bridge — baked into every dev app via the root layout.
//
// Responsibilities (the "whole point" of the vibe-coding error pipeline):
//   1. Fully suppress Next.js/Turbopack/React dev overlays + the dev-tools
//      indicator on the app itself — visitors and the studio preview never see
//      ANY native dev UI (no toast, no error modal, no nextjs.org links).
//   2. Capture runtime errors, unhandled rejections, console errors, AND the
//      text of any Next.js error overlay (build/compile/runtime), then forward
//      them to the studio so they appear in the preview's Problems console with
//      a "Fix" button. Builder/platform errors are a separate concern (admin).
//   3. Provide the studio's click-to-select tool + route reporting (iframe only,
//      origin-locked to the studio).
//
// Inert for normal visitors except the overlay suppression: messages are only
// sent/accepted across the studio origin, and only when embedded in an iframe.
// Domain-agnostic studio trust: the embedding studio can live on any per-clone
// host (west1.mango9.com, east1.mango9.com, ...) or the shared app zone, so we
// never bake a single studio domain. We trust any parent whose origin ends in an
// allowlisted platform suffix, and target outbound posts at the ACTUAL embedding
// origin (from document.referrer).
function m9IsTrustedOrigin(origin: string): boolean {
  try {
    const h = new URL(origin).hostname
    return (
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h === 'mango9.com' ||
      h.endsWith('.mango9.com') ||
      h === 'mango9.app' ||
      h.endsWith('.mango9.app')
    )
  } catch {
    return false
  }
}
function m9StudioOrigin(): string {
  try {
    if (typeof document !== 'undefined' && document.referrer) {
      const o = new URL(document.referrer).origin
      if (m9IsTrustedOrigin(o)) return o
    }
  } catch {
    /* noop */
  }
  return '*'
}

// Every known native dev-overlay / indicator surface. Anything whose custom
// element tag starts with "nextjs-" is also treated as native (future-proofs
// across Next/Turbopack versions that rename the overlay element).
const KILL =
  'nextjs-portal,[data-nextjs-dialog-overlay],[data-nextjs-dialog],[data-nextjs-toast],' +
  '[data-nextjs-toast-wrapper],[data-nextjs-error-overlay],[data-nextjs-dev-tools-button],' +
  '[data-next-badge-root],[data-next-badge],nextjs-dev-tools-indicator,#__next-build-watcher,' +
  '#__next-prerender-indicator,.react-error-overlay,#react-refresh-overlay,vite-error-overlay,#vite-error-overlay'

// In the studio preview we KEEP the error dialog visible. Its native toolbar/links/
// call-stack are stripped and a "Send to chat" button is added by the baked
// next-devtools overlay patch (goldenimage/overlay-brand.js), which also covers
// Turbopack COMPILE errors where this app bundle never mounts. We still always hide
// the dev-tools chrome (toast/badge/indicator) here. Outside the iframe (real
// visitors) the full KILL set is hidden so no native dev UI ever shows.
const KILL_CHROME =
  '[data-nextjs-toast],[data-nextjs-toast-wrapper],[data-nextjs-dev-tools-button],' +
  '[data-next-badge-root],[data-next-badge],nextjs-dev-tools-indicator,#__next-build-watcher,' +
  '#__next-prerender-indicator'

export default function M9Bridge() {
  useEffect(() => {
    const w = window as unknown as { __m9bridge?: number }
    if (w.__m9bridge) return
    w.__m9bridge = 1

    const STUDIO_ORIGIN = m9StudioOrigin()

    let inIframe = true
    try {
      inIframe = window.self !== window.top
    } catch {
      inIframe = true
    }

    // 1) CSS: make every native dev surface invisible instantly (first line of
    //    defence; the observer/sweep below remove the nodes outright).
    try {
      const st = document.createElement('style')
      st.setAttribute('data-m9', '1')
      st.textContent =
        (inIframe ? KILL_CHROME : KILL) +
        '{display:none !important;visibility:hidden !important;opacity:0 !important;pointer-events:none !important}' +
        '.m9-hl{outline:2px solid #E8601A !important;outline-offset:-2px !important;cursor:crosshair !important}'
      ;(document.head || document.documentElement).appendChild(st)
    } catch {
      /* noop */
    }

    const post = (type: string, payload?: unknown) => {
      try {
        window.parent.postMessage(payload === undefined ? { type } : { type, payload }, STUDIO_ORIGIN)
      } catch {
        /* noop */
      }
    }

    // Overlay presentation (hiding the native toolbar icons / external links /
    // right-side call stack + adding the branded "Send to chat" button) is handled
    // by the baked next-devtools patch (goldenimage/overlay-brand.js) so it ALSO
    // works for Turbopack compile errors, where this app bundle never mounts. Here
    // we only capture the overlay text for the Problems console.

    // 2) Error capture -> studio Problems console (deduped bursts).
    const seen = new Map<string, number>()
    const report = (kind: string, message: string, stack?: string) => {
      const msg = String(message || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 600)
      if (!msg) return
      const key = kind + '|' + msg.slice(0, 160)
      const now = Date.now()
      if (now - (seen.get(key) || 0) < 1500) return
      seen.set(key, now)
      post('m9-error', {
        kind,
        message: msg,
        stack: String(stack || '').slice(0, 4000),
        page: location.pathname,
        ts: now,
      })
    }

    window.addEventListener('error', (e: ErrorEvent) => {
      const err = e.error as Error | undefined
      report('runtime', e.message || (err && err.message) || 'Script error', err && err.stack)
    })
    window.addEventListener('unhandledrejection', (e: PromiseRejectionEvent) => {
      const r = e.reason as { message?: string; stack?: string } | undefined
      report('promise', (r && (r.message || String(r))) || 'Unhandled promise rejection', r && r.stack)
    })
    try {
      const orig = console.error.bind(console)
      const fmt = (a: unknown): string => {
        if (typeof a === 'string') return a
        const e = a as { message?: string }
        if (e && typeof e.message === 'string') return e.message
        if (a === null || a === undefined) return ''
        try {
          return JSON.stringify(a).slice(0, 200)
        } catch {
          return String(a)
        }
      }
      // Anything a dev app prints to console.error IS an error worth surfacing.
      // The old keyword ALLOWLIST silently dropped real problems ("Maximum
      // update depth exceeded", duplicate-key warnings, hydration mismatches…),
      // so we now forward everything except known framework noise.
      const NOISE =
        /Download the React DevTools|\[HMR\]|\[Fast Refresh\]|ReactDOM.render is no longer supported/i
      console.error = (...args: unknown[]) => {
        try {
          const errObj = args.find((a) => a instanceof Error) as Error | undefined
          const text = args.map(fmt).join(' ').trim()
          if (text && !NOISE.test(text)) {
            report('console', text, errObj && errObj.stack)
          }
        } catch {
          /* noop */
        }
        orig(...(args as []))
      }
    } catch {
      /* noop */
    }

    // 3) Kill native dev surfaces outright. We extract the Next.js overlay text
    //    (build/compile/runtime) so it still reaches our Problems console, then
    //    hide + remove the node so the native UI never shows.
    const readPortal = (node: Element) => {
      try {
        const sr = (node as Element & { shadowRoot?: ShadowRoot | null }).shadowRoot
        if (!sr) return
        // Only a REAL error overlay carries an error dialog/terminal. The
        // dev-tools indicator and toast containers also live in <nextjs-portal>,
        // and the shadow root's reset <style> contains text like
        // "...the direction property is not reset...", so reading the whole
        // shadow textContent produced false "build error" reports.
        const dialog = sr.querySelector(
          '[data-nextjs-dialog], [data-nextjs-error-overlay], [data-nextjs-terminal]',
        ) as HTMLElement | null
        if (!dialog) return
        // innerText = rendered text only (skips <style>/<script>), so the reset
        // stylesheet never leaks into the reported message.
        const txt = (dialog.innerText || dialog.textContent || '').replace(/\s+/g, ' ').trim()
        if (
          txt &&
          /(Error:|Failed to compile|Build Error|Unhandled Runtime|Module not found|ReferenceError|TypeError|SyntaxError|Cannot find|is not defined|is not a function|Unexpected token)/i.test(
            txt,
          )
        ) {
          report('build', txt.slice(0, 600))
        }
      } catch {
        /* noop */
      }
    }

    const isNative = (el: Element): boolean => {
      try {
        const tag = (el.tagName || '').toLowerCase()
        if (tag.indexOf('nextjs-') === 0) return true
        return !!(el.matches && el.matches(KILL))
      } catch {
        return false
      }
    }

    const hideEl = (el: Element) => {
      try {
        const s = (el as HTMLElement).style
        s.setProperty('display', 'none', 'important')
        s.setProperty('visibility', 'hidden', 'important')
        s.setProperty('opacity', '0', 'important')
        s.setProperty('pointer-events', 'none', 'important')
      } catch {
        /* noop */
      }
    }

    // Hide instantly (covers unknown future tags the CSS may miss → no flash),
    // read the error text across a couple ticks (overlay populates async), then
    // remove the node so nothing native lingers.
    const handleNative = (el: Element) => {
      const sr = (el as Element & { shadowRoot?: ShadowRoot | null }).shadowRoot
      if (inIframe && sr) {
        readPortal(el)
        setTimeout(() => {
          readPortal(el)
        }, 120)
        setTimeout(() => {
          readPortal(el)
        }, 450)
        return
      }
      hideEl(el)
      readPortal(el)
      setTimeout(() => readPortal(el), 120)
      setTimeout(() => {
        readPortal(el)
        try {
          el.remove()
        } catch {
          /* noop */
        }
      }, 450)
    }

    try {
      const mo = new MutationObserver((muts) => {
        for (const m of muts) {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === 1 && isNative(n as Element)) handleNative(n as Element)
          })
        }
      })
      mo.observe(document.documentElement, { childList: true, subtree: true })
      // Sweep anything already present or missed by the observer; keep it running
      // as a cheap backstop (re-hides survivors, captures lingering overlays).
      const sweep = () => {
        try {
          document.querySelectorAll(KILL).forEach((el) => {
            const sr = (el as Element & { shadowRoot?: ShadowRoot | null }).shadowRoot
            if (inIframe && sr) {
              readPortal(el)
            } else {
              hideEl(el)
              readPortal(el)
            }
          })
        } catch {
          /* noop */
        }
      }
      sweep()
      setInterval(sweep, 800)
    } catch {
      /* noop */
    }

    // 4) Studio-only tools (origin-locked): click-to-select + route reporting.
    if (inIframe) {
      let on = false
      let hov: Element | null = null
      const cssPath = (el: Element | null): string => {
        if (!el || el.nodeType !== 1) return ''
        const elId = (el as HTMLElement).id
        if (elId) return '#' + elId
        const parts: string[] = []
        let n: Element | null = el
        let depth = 0
        while (n && n.nodeType === 1 && depth < 5) {
          let s = n.tagName.toLowerCase()
          const id = (n as HTMLElement).id
          if (id) {
            parts.unshift('#' + id)
            break
          }
          const cn = typeof n.className === 'string' ? n.className : ''
          const cls = cn
            .trim()
            .split(/\s+/)
            .filter((c) => c && c.indexOf('m9-') !== 0)
            .slice(0, 2)
          if (cls.length) s += '.' + cls.join('.')
          const p: Element | null = n.parentElement
          if (p) {
            const tag = n.tagName
            const same = Array.prototype.filter.call(p.children, (c: Element) => c.tagName === tag) as Element[]
            if (same.length > 1) s += ':nth-of-type(' + (Array.prototype.indexOf.call(p.children, n) + 1) + ')'
          }
          parts.unshift(s)
          n = n.parentElement
          depth++
        }
        return parts.join(' > ')
      }
      const label = (el: Element) => {
        const t = (el.tagName || '').toLowerCase()
        const tx = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)
        return tx ? t + ' "' + tx + '"' : t
      }
      const setCursor = (v: string) => {
        try {
          document.documentElement.style.cursor = v
        } catch {
          /* noop */
        }
      }
      window.addEventListener('message', (e: MessageEvent) => {
        if (!m9IsTrustedOrigin(e.origin)) return
        const d = e.data as { type?: string; on?: boolean } | null
        if (!d || d.type !== 'm9-select-mode') return
        on = !!d.on
        if (!on && hov) {
          try {
            hov.classList.remove('m9-hl')
          } catch {
            /* noop */
          }
          hov = null
        }
        setCursor(on ? 'crosshair' : '')
      })
      document.addEventListener(
        'mouseover',
        (e: Event) => {
          if (!on) return
          const t = e.target as Element | null
          if (hov && hov !== t) {
            try {
              hov.classList.remove('m9-hl')
            } catch {
              /* noop */
            }
          }
          hov = t
          if (t && t.classList) t.classList.add('m9-hl')
        },
        true,
      )
      document.addEventListener(
        'mouseout',
        (e: Event) => {
          if (!on) return
          const t = e.target as Element | null
          if (t && t.classList) t.classList.remove('m9-hl')
        },
        true,
      )
      document.addEventListener(
        'click',
        (e: Event) => {
          if (!on) return
          e.preventDefault()
          e.stopPropagation()
          const el = e.target as Element | null
          if (!el) return
          try {
            el.classList.remove('m9-hl')
          } catch {
            /* noop */
          }
          const html = ((el as HTMLElement).outerHTML || '')
            .replace(/\sclass="[^"]*m9-hl[^"]*"/, '')
            .slice(0, 2000)
          post('m9-picked', {
            selector: cssPath(el),
            label: label(el),
            html,
            page: location.pathname,
            tag: (el.tagName || '').toLowerCase(),
          })
          on = false
          setCursor('')
        },
        true,
      )
      const reportRoute = () => post('m9-route', { path: location.pathname + location.search })
      try {
        const push = history.pushState
        history.pushState = function (this: History, ...a: Parameters<History['pushState']>) {
          const r = push.apply(this, a)
          reportRoute()
          return r
        }
        const repl = history.replaceState
        history.replaceState = function (this: History, ...a: Parameters<History['replaceState']>) {
          const r = repl.apply(this, a)
          reportRoute()
          return r
        }
        window.addEventListener('popstate', reportRoute)
      } catch {
        /* noop */
      }
      post('m9-bridge-ready')
      reportRoute()
    }
  }, [])
  return null
}
