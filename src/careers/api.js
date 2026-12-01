// Browser side of the careers API. Everything comes from Frappe through /api/public/careers.
const BASE = '/api/public/careers'

async function request(url, options) {
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, ...options })
    const body = await res.json().catch(() => null)
    if (body && typeof body.ok === 'boolean') return body
    return { ok: false, error: { code: 'SERVER', message: 'Unexpected response from the server.' } }
  } catch {
    return {
      ok: false,
      error: { code: 'NETWORK', message: 'Could not reach the server. Check your connection and try again.' },
    }
  }
}

export const listJobs = () => request(`${BASE}/jobs`)
export const getJob = (slug) => request(`${BASE}/jobs/${encodeURIComponent(slug)}`)
export const getOptions = () => request(`${BASE}/options`)
/** @param {FormData} form */
export const applyToJob = (form) => request(`${BASE}/apply`, { method: 'POST', body: form })
