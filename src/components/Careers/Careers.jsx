// Careers pages. All data comes from Frappe; visible wording comes from HRMS's own
// jobs pages and Job Application web form (Job Openings, Apply Now, Salary Range,
// Closes On, Opening closed., Thank you for applying.) or the old site's card design.
import { useEffect, useState } from 'react'
import { listJobs, getJob } from '../../careers/api.js'
import { excerpt, formatDate, formatPay, sanitizeHtml } from '../../careers/format.js'
import { matchCareerJob } from '../../router.js'
import JobApplyForm from './JobApplyForm.jsx'
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseIcon,
  ChartIcon,
  CheckIcon,
  ChipIcon,
  CodeIcon,
  MapPinIcon,
  MegaphoneIcon,
  PaletteIcon,
  ServerIcon,
} from '../Icons/Icons.jsx'
import './Careers.css'

function useTitle(title) {
  useEffect(() => {
    const previous = document.title
    document.title = title
    return () => {
      document.title = previous
    }
  }, [title])
}

/**
 * Calls `fn(arg)` from the careers API and returns its result, or { loading: true }.
 * `fn` must be a stable (module-level) function. Late responses after a change are ignored.
 */
function useRequest(fn, arg) {
  const [result, setResult] = useState(null)
  useEffect(() => {
    let live = true
    fn(arg).then((res) => live && setResult({ fn, arg, res }))
    return () => {
      live = false
    }
  }, [fn, arg])
  return result && result.fn === fn && result.arg === arg ? result.res : { loading: true }
}

const nothing = async () => ({ ok: false })

// While the website isn't connected to ERPNext yet (no API keys on the server), point to the public
// HRMS jobs page on the company's Frappe site: same openings, and applications land in ERPNext.
const JOBS_PORTAL = 'https://buildtogether.frappe.cloud/jobs'
const notConnected = (res) => res.error?.code === 'NOT_CONFIGURED'

function JobsPortalLink() {
  return (
    <a href={JOBS_PORTAL} className="cr-btn cr-btn--primary" target="_blank" rel="noopener noreferrer">
      View Job Openings <ArrowRight size={16} />
    </a>
  )
}

/** "Tech - B · Intern · Remote" */
const metaLine = (job) => [job.department, job.employment_type, job.location].filter(Boolean).join(' · ')

/* ---------- /careers ---------- */

// Department names are free text in Frappe, so match on keywords; anything else gets ServerIcon
const DEPARTMENT_ICONS = [
  [/design/i, PaletteIcon],
  [/\bai\b|\bml\b|machine|data/i, ChipIcon],
  [/market/i, MegaphoneIcon],
  [/business|sales|delivery|operation/i, ChartIcon],
  [/develop|engineer|tech/i, CodeIcon],
]

function DepartmentIcon({ department }) {
  const Icon = DEPARTMENT_ICONS.find(([re]) => re.test(department || ''))?.[1] || ServerIcon
  return <Icon />
}

function JobCard({ job }) {
  const text = excerpt(job.description)
  return (
    <li className="cr-card">
      <span className="cr-card__icon">
        <DepartmentIcon department={job.department} />
      </span>
      <h3 className="cr-card__title">{job.job_title}</h3>
      <p className="cr-card__meta">
        {job.department && (
          <span>
            <BriefcaseIcon /> {job.department}
          </span>
        )}
        {job.location && (
          <span>
            <MapPinIcon /> {job.location}
          </span>
        )}
        {job.employment_type && <span>{job.employment_type}</span>}
      </p>
      {text ? <p className="cr-card__text">{text}</p> : <span className="cr-card__spacer" />}
      <a href={`/careers/${job.route}`} className="cr-card__link">
        View Details <ArrowRight size={16} />
        <span className="visually-hidden"> {job.job_title}</span>
      </a>
    </li>
  )
}

function CareersList() {
  useTitle('Job Openings | Build Together')
  const res = useRequest(listJobs)

  return (
    <div className="container cr-page">
      <header className="cr-header">
        <h1 className="cr-h1">Job Openings</h1>
        {res.ok && (
          <p className="cr-count">
            Showing {res.data.length} {res.data.length === 1 ? 'result' : 'results'}
          </p>
        )}
      </header>

      {res.loading ? (
        <div className="cr-cards" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="cr-card cr-card--skeleton" />
          ))}
        </div>
      ) : notConnected(res) ? (
        <JobsPortalLink />
      ) : !res.ok ? (
        <div className="cr-empty" role="alert">
          <p>{res.error?.message}</p>
        </div>
      ) : (
        res.data.length > 0 && (
          <ul className="cr-cards">
            {res.data.map((job) => (
              <JobCard key={job.name} job={job} />
            ))}
          </ul>
        )
      )}
    </div>
  )
}

/* ---------- /careers/:slug ---------- */

function BackLink() {
  return (
    <a href="/careers" className="cr-back">
      <ArrowLeft size={16} /> Job Openings
    </a>
  )
}

/** Same fields and labels as the HRMS job page. */
function JobDetails({ job }) {
  const rows = [
    ['Department', job.department],
    ['Employment Type', job.employment_type],
    ['Location', job.location],
    ['Salary Range', formatPay(job)],
    ['Posted On', formatDate(job.posted_on)],
    ['Closes On', formatDate(job.closes_on)],
  ].filter(([, value]) => value)

  if (!rows.length) return null
  return (
    <aside className="cr-aside">
      <dl className="cr-details">
        {rows.map(([label, value]) => (
          <div key={label} className="cr-details__row">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}

function CareerJob({ slug }) {
  const res = useRequest(getJob, slug)
  const job = res.ok ? res.data : null
  useTitle(job ? `${job.job_title} | Build Together` : 'Job Openings | Build Together')

  if (res.loading) {
    return (
      <div className="container cr-page" aria-busy="true">
        <BackLink />
      </div>
    )
  }

  if (!job && notConnected(res)) {
    return (
      <div className="container cr-page">
        <h1 className="cr-h1">Job Openings</h1>
        <JobsPortalLink />
      </div>
    )
  }

  if (!job) {
    return (
      <div className="container cr-page">
        <BackLink />
        <h1 className="cr-h1">{res.error?.code === 'NOT_FOUND' ? 'Opening closed.' : res.error?.message}</h1>
      </div>
    )
  }

  const description = sanitizeHtml(job.description)
  return (
    <div className="container cr-page">
      <BackLink />

      <header className="cr-header cr-header--job">
        {metaLine(job) && <p className="cr-eyebrow">{metaLine(job)}</p>}
        <h1 className="cr-h1">{job.job_title}</h1>
        <a href="#apply" className="cr-btn cr-btn--primary">
          Apply Now
        </a>
      </header>

      <div className="cr-layout">
        <div className="cr-main">
          {description && <div className="cr-section cr-prose" dangerouslySetInnerHTML={{ __html: description }} />}

          <section id="apply" aria-labelledby="apply-heading" className="cr-section cr-apply">
            <h2 id="apply-heading" className="cr-h2">
              Job Application
            </h2>
            <JobApplyForm job={job} />
          </section>
        </div>

        <JobDetails job={job} />
      </div>
    </div>
  )
}

/* ---------- /careers/:slug/applied ---------- */

function CareerApplied({ slug }) {
  useTitle('Job Application | Build Together')
  // what the form handed over; missing if the page was opened directly
  const submitted = window.history.state || {}
  const res = useRequest(submitted.jobTitle ? nothing : getJob, slug)
  const jobTitle = submitted.jobTitle || (res.ok ? res.data.job_title : null)

  return (
    <div className="container cr-page cr-done">
      <span className="cr-done__icon" aria-hidden="true">
        <CheckIcon size={22} />
      </span>
      {jobTitle && <p className="cr-eyebrow">{jobTitle}</p>}
      {/* success message of the HRMS Job Application web form */}
      <h1 className="cr-h1">Thank you for applying.</h1>
      <div className="cr-actions">
        <a href="/careers" className="cr-btn cr-btn--secondary">
          <ArrowLeft size={16} /> Job Openings
        </a>
      </div>
    </div>
  )
}

export default function Careers({ path }) {
  const job = matchCareerJob(path)
  return (
    <div className="careers" data-theme-section="dark">
      {!job ? <CareersList /> : job.applied ? <CareerApplied slug={job.slug} /> : <CareerJob slug={job.slug} />}
    </div>
  )
}
