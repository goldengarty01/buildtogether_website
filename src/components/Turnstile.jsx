import { useEffect, useRef } from 'react'

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY

/**
 * Cloudflare Turnstile check, shown only when VITE_TURNSTILE_SITE_KEY is set. The widget
 * adds a hidden `turnstile_token` input to the form; the server verifies it.
 */
export default function Turnstile({ resetKey }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return
    let widgetId
    const render = () => {
      if (ref.current && window.turnstile)
        widgetId = window.turnstile.render(ref.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: 'dark',
          'response-field-name': 'turnstile_token',
        })
    }
    if (window.turnstile) render()
    else {
      let script = document.querySelector('script[data-turnstile]')
      if (!script) {
        script = document.createElement('script')
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.async = true
        script.dataset.turnstile = ''
        document.head.append(script)
      }
      script.addEventListener('load', render, { once: true })
    }
    return () => widgetId !== undefined && window.turnstile?.remove(widgetId)
  }, [resetKey])
  return TURNSTILE_SITE_KEY ? <div ref={ref} className="af-turnstile" /> : null
}
