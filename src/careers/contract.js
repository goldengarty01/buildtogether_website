/**
 * Careers contract between this website and the ERPNext/Frappe server routes.
 *
 * The browser never talks to ERPNext. It calls our own server routes, which use a
 * limited integration user (never Administrator).
 *
 *   GET  /api/public/careers/jobs          -> { ok: true, data: JobOpening[] }   (Open + Publish on Website)
 *   GET  /api/public/careers/jobs/:slug    -> { ok: true, data: JobOpening }     | 404 NOT_FOUND
 *   GET  /api/public/careers/options       -> { ok: true, data: { country, source, currency } }  (Link options from Frappe)
 *   POST /api/public/careers/apply         -> { ok: true, data: { reference } }  (multipart/form-data)
 *
 * Errors: { ok: false, error: { code, message, fields?: { [field]: message } } }
 *
 * Nothing here is invented: the website shows Job Opening fields as stored in Frappe and
 * collects exactly the fields of HRMS's own "Job Application" web form
 * (hrms/hr/web_form/job_application/job_application.json), with the same labels.
 */

/**
 * ERPNext "Job Opening", the public subset.
 * @typedef {object} JobOpening
 * @property {string} name               e.g. "HR-OPN-2026-0001"
 * @property {string} route              URL slug from the Job Opening "route" field
 * @property {string} job_title
 * @property {string} [designation]
 * @property {string} [department]
 * @property {string} [employment_type]
 * @property {string} [location]
 * @property {string} [posted_on]        datetime
 * @property {string} [closes_on]        date
 * @property {string} [currency]
 * @property {number} [lower_range]
 * @property {number} [upper_range]
 * @property {"Month"|"Year"} [salary_per]
 * @property {0|1} publish_salary_range  salary shown only when 1
 * @property {string} description        HTML
 */

/**
 * The HRMS "Job Application" web form, field for field (same names, labels and required flags).
 * Link fields take their options from Frappe via /options.
 */
export const APPLICATION_FORM = [
  { fieldname: 'applicant_name', label: 'Full Name', fieldtype: 'Data', reqd: 1 },
  { fieldname: 'email_id', label: 'Email Address', fieldtype: 'Data', options: 'Email', reqd: 1 },
  { fieldname: 'phone_number', label: 'Phone Number', fieldtype: 'Data', options: 'Phone' },
  { fieldname: 'country', label: 'Country of Residence', fieldtype: 'Link', options: 'Country' },
  { fieldname: 'source', label: 'Source', fieldtype: 'Link', options: 'Job Applicant Source' },
  { fieldname: 'cover_letter', label: 'Cover Letter', fieldtype: 'Text' },
  { fieldname: 'resume_link', label: 'Resume Link', fieldtype: 'Data' },
  { fieldname: 'resume_attachment', label: 'Resume Attachment', fieldtype: 'Attach' },
  { section: 'Expected Salary Range per month' },
  { fieldname: 'currency', label: 'Currency', fieldtype: 'Link', options: 'Currency' },
  { fieldname: 'lower_range', label: 'Lower Range', fieldtype: 'Currency' },
  { fieldname: 'upper_range', label: 'Upper Range', fieldtype: 'Currency' },
]

/** Fields copied onto the Job Applicant (job_title is added by the server, the file is uploaded separately). */
export const APPLICANT_VALUE_FIELDS = APPLICATION_FORM.filter(
  (f) => f.fieldname && f.fieldname !== 'resume_attachment',
).map((f) => f.fieldname)

// Upload limits from the company's website guide (resume stored as a private file).
export const RESUME_MAX_BYTES = 4 * 1024 * 1024
export const RESUME_EXTENSIONS = ['.pdf', '.docx']
