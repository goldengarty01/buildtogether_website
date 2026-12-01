/**
 * Careers API: the only code that talks to ERPNext/Frappe.
 *
 * Runs on the server only (Vercel functions in /api, or the Vite dev middleware in
 * vite.config.js). It reads the integration user's key from server environment
 * variables, which are never sent to the browser.
 *
 *   GET  /api/public/careers/jobs         open, published Job Openings
 *   GET  /api/public/careers/jobs/:slug   one of them
 *   GET  /api/public/careers/options      Link options for the form (Country, Job Applicant Source, Currency)
 *   POST /api/public/careers/apply        creates a Job Applicant + private resume file
 *
 * Responses: { ok: true, data } or { ok: false, error: { code, message, fields? } }.
 *
 * Environment (server only, never prefixed with VITE_):
 *   FRAPPE_URL            e.g. https://buildtogether.frappe.cloud
 *   FRAPPE_API_KEY        API key of the limited "website integration" user (never Administrator)
 *   FRAPPE_API_SECRET     its API secret
 *   TURNSTILE_SECRET_KEY  optional; when set, every application must pass Cloudflare Turnstile
 */
import { validateApplication } from '../src/careers/validate.js'
import { APPLICANT_VALUE_FIELDS } from '../src/careers/contract.js'
import { clientIp, rateLimiter, turnstilePassed } from './protect.js'

const JOB_FIELDS = [
  'name',
  'job_title',
  'route',
  'designation',
  'department',
  'employment_type',
  'location',
  'status',
  'publish',
  'posted_on',
  'closes_on',
  'currency',
  'lower_range',
  'upper_range',
  'salary_per',
  'publish_salary_range',
  'description',
]

// HRMS Job Application web form fields copied onto the Job Applicant (resume is uploaded separately)
const NUMBER_FIELDS = new Set(['lower_range', 'upper_range'])

/* ---------- responses ---------- */

function json(status, body, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  })
}

const ok = (data, headers) => json(200, { ok: true, data }, headers)
const fail = (status, code, message, fields) =>
  json(status, { ok: false, error: { code, message, ...(fields ? { fields } : {}) } })

/* ---------- Frappe client ---------- */

class FrappeError extends Error {
  constructor(status, body) {
    super(frappeMessage(body) || `Frappe responded with ${status}`)
    this.status = status
    this.excType = body?.exc_type
  }
}

/** Frappe puts user-facing errors in _server_messages: a JSON list of JSON objects. */
function frappeMessage(body) {
  try {
    const first = JSON.parse(JSON.parse(body._server_messages)[0])
    return String(first.message || '').replace(/<[^>]+>/g, '').trim()
  } catch {
    return body?.exception || body?.message || ''
  }
}

function config(env) {
  const url = (env.FRAPPE_URL || '').replace(/\/+$/, '')
  if (!url || !env.FRAPPE_API_KEY || !env.FRAPPE_API_SECRET) return null
  return { url, auth: `token ${env.FRAPPE_API_KEY}:${env.FRAPPE_API_SECRET}` }
}

async function frappe(cfg, path, { method = 'GET', body, query } = {}) {
  const url = new URL(cfg.url + path)
  for (const [k, v] of Object.entries(query || {})) url.searchParams.set(k, typeof v === 'string' ? v : JSON.stringify(v))

  const headers = { Authorization: cfg.auth, Accept: 'application/json' }
  let payload = body
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  const res = await fetch(url, { method, headers, body: payload, signal: AbortSignal.timeout(20000) })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new FrappeError(res.status, data)
  return data
}

const resource = (doctype, name = '') =>
  `/api/resource/${encodeURIComponent(doctype)}${name ? `/${encodeURIComponent(name)}` : ''}`

/* ---------- jobs ---------- */

/** "jobs/buildtogether/software_developer" -> "software-developer" (what the website URL uses). */
function slugOf(job) {
  const last = (job.route || job.job_title || job.name).split('/').filter(Boolean).pop()
  return last
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function toPublicJob(job) {
  const { publish: _publish, ...rest } = job
  return { ...rest, route: slugOf(job) }
}

/** Options for the form's Link fields, straight from Frappe. */
async function linkOptions(cfg) {
  const names = async (doctype, filters) =>
    (
      await frappe(cfg, resource(doctype), {
        query: { fields: ['name'], filters: filters || [], order_by: 'name asc', limit_page_length: '0' },
      })
    ).data.map((d) => d.name)
  const [country, source, currency] = await Promise.all([
    names('Country'),
    names('Job Applicant Source'),
    names('Currency', [['enabled', '=', 1]]),
  ])
  return { country, source, currency }
}

async function openJobs(cfg) {
  const today = new Date().toISOString().slice(0, 10)
  const res = await frappe(cfg, resource('Job Opening'), {
    query: {
      fields: JOB_FIELDS,
      filters: [
        ['status', '=', 'Open'],
        ['publish', '=', 1],
      ],
      order_by: 'posted_on desc',
      limit_page_length: '100',
    },
  })
  // closes_on is enforced by an ERPNext daily job; hide anything past its date in the meantime
  return (res.data || []).filter((j) => !j.closes_on || j.closes_on >= today).map(toPublicJob)
}

/* ---------- abuse protection ---------- */

const rateLimited = rateLimiter({ max: 5 })

/* ---------- apply ---------- */

async function apply(cfg, env, request) {
  const ip = clientIp(request)
  if (rateLimited(ip)) return fail(429, 'RATE_LIMITED', 'Too many applications from your network. Please try again later.')

  let form
  try {
    form = await request.formData()
  } catch {
    return fail(400, 'VALIDATION', 'The application could not be read. Please try again.')
  }

  // honeypot filled in: pretend it worked so bots learn nothing
  if (form.get('company_website')) return ok({ reference: null })

  const token = form.get('turnstile_token') || form.get('cf-turnstile-response')
  if (!(await turnstilePassed(env, token, ip)))
    return fail(400, 'CAPTCHA', 'Please complete the security check and try again.')

  const values = Object.fromEntries(form)
  const fields = validateApplication(values)
  if (Object.keys(fields).length) return fail(422, 'VALIDATION', 'Please fix the highlighted fields.', fields)

  // the job must exist, be open and be published
  const jobName = String(values.job_title || '')
  let job
  try {
    job = (await frappe(cfg, resource('Job Opening', jobName), { query: { fields: ['name', 'status', 'publish'] } })).data
  } catch (e) {
    if (e.status === 404) return fail(404, 'NOT_FOUND', 'Opening closed.')
    throw e
  }
  if (job.status !== 'Open' || !job.publish) return fail(409, 'JOB_CLOSED', 'Opening closed.')

  const email = String(values.email_id).trim()
  const file = values.resume_attachment && values.resume_attachment.size ? values.resume_attachment : null

  // one application per person per opening; a record whose resume upload failed earlier is reused
  const existing = await frappe(cfg, resource('Job Applicant'), {
    query: {
      fields: ['name', 'resume_attachment'],
      filters: [
        ['email_id', '=', email],
        ['job_title', '=', job.name],
      ],
      limit_page_length: '1',
    },
  })
  let applicant = existing.data?.[0]
  if (applicant && (applicant.resume_attachment || !file))
    return fail(409, 'ALREADY_APPLIED', 'You have already applied for this opening.')

  if (!applicant) {
    const doc = { job_title: job.name, email_id: email }
    for (const f of APPLICANT_VALUE_FIELDS) {
      if (f === 'email_id') continue
      const v = String(values[f] ?? '').trim()
      if (v) doc[f] = NUMBER_FIELDS.has(f) ? Number(v) : v
    }
    applicant = (await frappe(cfg, resource('Job Applicant'), { method: 'POST', body: doc })).data
  }

  if (!file) return ok({ reference: applicant.name })

  // Resume Attachment: private file attached to the applicant, then linked from the field
  const upload = new FormData()
  upload.set('file', file, file.name)
  upload.set('is_private', '1')
  upload.set('doctype', 'Job Applicant')
  upload.set('docname', applicant.name)
  upload.set('fieldname', 'resume_attachment')
  let uploaded
  try {
    uploaded = await frappe(cfg, '/api/method/upload_file', { method: 'POST', body: upload })
  } catch (e) {
    // Frappe opens PDFs on upload; a damaged one fails here. The applicant record is kept,
    // and a retry with a good file reuses it (see the lookup above).
    if (/^Pdf|PdfReadError/.test(e.excType || ''))
      return fail(422, 'VALIDATION', 'Please fix the highlighted fields.', {
        resume_attachment: 'This PDF could not be read. Please upload another copy, or a DOCX file.',
      })
    throw e
  }
  await frappe(cfg, resource('Job Applicant', applicant.name), {
    method: 'PUT',
    body: { resume_attachment: uploaded.message.file_url },
  })

  return ok({ reference: applicant.name })
}

/* ---------- router ---------- */

const PREFIX = '/api/public/careers'

/** Handles every /api/public/careers request. `env` is process.env (or Vite's loadEnv in dev). */
export async function handleCareers(request, env) {
  const { pathname } = new URL(request.url)
  const path = pathname.replace(/\/+$/, '')

  const cfg = config(env)
  if (!cfg) {
    console.error('[careers] FRAPPE_URL / FRAPPE_API_KEY / FRAPPE_API_SECRET are not set')
    return fail(503, 'NOT_CONFIGURED', 'Applications are temporarily unavailable. Please try again later.')
  }

  try {
    if (request.method === 'GET' && path === `${PREFIX}/jobs`) {
      // cached at Vercel's edge for a minute so visitors don't each hit ERPNext
      return ok(await openJobs(cfg), { 'cache-control': 'public, s-maxage=60, stale-while-revalidate=300' })
    }

    if (request.method === 'GET' && path.startsWith(`${PREFIX}/jobs/`)) {
      const slug = decodeURIComponent(path.slice(`${PREFIX}/jobs/`.length))
      const job = (await openJobs(cfg)).find((j) => j.route === slug)
      return job
        ? ok(job, { 'cache-control': 'public, s-maxage=60, stale-while-revalidate=300' })
        : fail(404, 'NOT_FOUND', 'Opening closed.')
    }

    if (request.method === 'GET' && path === `${PREFIX}/options`) {
      return ok(await linkOptions(cfg), { 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400' })
    }

    if (request.method === 'POST' && path === `${PREFIX}/apply`) return await apply(cfg, env, request)

    return fail(404, 'NOT_FOUND', 'Not found.')
  } catch (e) {
    // log the detail for us; show the visitor a plain message
    console.error('[careers]', e.status || '', e.excType || '', e.message)
    if (e.excType === 'DuplicateEntryError')
      return fail(409, 'ALREADY_APPLIED', 'You have already applied for this role. We will be in touch by email.')
    if (['ValidationError', 'MandatoryError', 'LinkValidationError', 'InvalidPhoneNumberError', 'InvalidEmailAddressError'].includes(e.excType))
      return fail(422, 'VALIDATION', e.message || 'Please check your details and try again.')
    return fail(502, 'SERVER', 'Something went wrong on our side. Please try again in a few minutes.')
  }
}
