// Spam protection shared by the website's server routes (careers and enquiry).
// The hidden honeypot field stops only simple bots; Turnstile is the real gate.

/** First client IP from the proxy headers (Vercel sets x-forwarded-for). */
export const clientIp = (request) => (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'

/**
 * Best effort: each serverless instance keeps its own counts.
 * Returns a function `(ip) => true` when the ip went over `max` requests in `windowMs`.
 */
export function rateLimiter({ max = 5, windowMs = 10 * 60 * 1000 } = {}) {
  const hits = new Map()
  return (ip) => {
    const now = Date.now()
    const recent = (hits.get(ip) || []).filter((t) => now - t < windowMs)
    recent.push(now)
    hits.set(ip, recent)
    if (hits.size > 5000) hits.clear()
    return recent.length > max
  }
}

/** Cloudflare Turnstile. Passes when TURNSTILE_SECRET_KEY is not set (local development). */
export async function turnstilePassed(env, token, ip) {
  if (!env.TURNSTILE_SECRET_KEY) return true
  if (!token) return false
  const body = new FormData()
  body.set('secret', env.TURNSTILE_SECRET_KEY)
  body.set('response', String(token))
  if (ip && ip !== 'unknown') body.set('remoteip', ip)
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body })
  const data = await res.json().catch(() => ({}))
  return data.success === true
}
