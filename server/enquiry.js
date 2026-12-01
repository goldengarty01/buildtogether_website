/**
 * Contact form -> ERPNext Lead.
 * The route from "Build Together CRM Flow Guide" section 6.5 (app/api/enquiry/route.ts), for this
 * Vite + Vercel project. It calls the buildtogether app method
 * buildtogether.website.public.submit_enquiry (guide section 6.4), which creates the Lead or adds
 * a note to the existing Lead with the same email.
 *
 * Server environment (guide Table 11; never NEXT_PUBLIC_ or VITE_):
 *   ERPNEXT_URL          ERPNext site address, no trailing slash. Use a test site first.
 *   ERPNEXT_API_KEY      API key of the website user (Website User with only "Website Integration")
 *   ERPNEXT_API_SECRET   its secret
 *   TURNSTILE_SECRET_KEY optional; when set, the form's Turnstile check is required (guide 6.7)
 */
import { clientIp, rateLimiter, turnstilePassed } from './protect.js'

const FIELDS = ['first_name', 'last_name', 'company_name', 'email_id', 'mobile_no', 'requirement']
const FAILED = 'We could not send your message. Please email us instead.'

// guide 6.7: a rate limit in the route
const rateLimited = rateLimiter({ max: 5 })

const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

/** @param {Request} request @param {Record<string, string | undefined>} env */
export async function handleEnquiry(request, env) {
  if (request.method !== 'POST') return json({ ok: false, message: FAILED }, 405)

  const body = await request.json().catch(() => null)
  if (!body) return json({ ok: false, message: FAILED }, 400)

  // Honeypot: people never see this field, simple bots fill it.
  if (body.website_url) return json({ ok: true })

  const ip = clientIp(request)
  if (rateLimited(ip)) return json({ ok: false, message: FAILED }, 429)
  if (!(await turnstilePassed(env, body.turnstile_token, ip))) return json({ ok: false, message: FAILED }, 400)

  const data = Object.fromEntries(FIELDS.map((field) => [field, String(body[field] ?? '').trim()]))
  if (!data.first_name || !data.email_id || !data.requirement) {
    return json({ ok: false, message: 'Name, email and requirement are required.' }, 400)
  }

  const { ERPNEXT_URL, ERPNEXT_API_KEY, ERPNEXT_API_SECRET } = env
  if (!ERPNEXT_URL || !ERPNEXT_API_KEY || !ERPNEXT_API_SECRET) {
    // not connected to ERPNext yet: the form falls back to the visitor's email app
    return json({ ok: false, code: 'NOT_CONFIGURED', message: FAILED }, 503)
  }
  try {
    const response = await fetch(`${ERPNEXT_URL}/api/method/buildtogether.website.public.submit_enquiry`, {
      method: 'POST',
      headers: {
        Authorization: `token ${ERPNEXT_API_KEY}:${ERPNEXT_API_SECRET}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(10_000),
    })
    if (response.ok) return json({ ok: true })
    console.error('ERPNext rejected the enquiry with status', response.status)
  } catch (error) {
    console.error('ERPNext could not be reached', error)
  }
  // guide 6.7: show the visitor a short message only; ERPNext errors can contain record names
  return json({ ok: false, message: FAILED }, 502)
}
