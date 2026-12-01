// Shared by the browser form and the server route (server/careers.js), so both apply
// exactly the same rules. Keep this file free of browser-only and Vite-only APIs.
// Required fields follow the HRMS Job Application web form: only Full Name and Email Address.
import { APPLICATION_FORM, RESUME_EXTENSIONS, RESUME_MAX_BYTES } from './contract.js'

const label = (name) => APPLICATION_FORM.find((f) => f.fieldname === name)?.label || name

/** Returns { fieldName: message } for every problem; empty object when valid. */
export function validateApplication(values) {
  const fields = {}
  const text = (name) => (values[name] ?? '').toString().trim()

  for (const f of APPLICATION_FORM) {
    if (f.reqd && !text(f.fieldname)) fields[f.fieldname] = `${f.label} is required.`
  }
  if (text('email_id') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text('email_id')))
    fields.email_id = `${label('email_id')} is not a valid email address.`

  for (const name of ['lower_range', 'upper_range']) {
    const v = text(name)
    if (v && !(Number(v) >= 0)) fields[name] = `${label(name)} must be a number.`
  }

  const file = values.resume_attachment
  if (file && file.size) {
    if (!RESUME_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext)))
      fields.resume_attachment = 'Please upload a PDF or DOCX file.'
    else if (file.size > RESUME_MAX_BYTES) fields.resume_attachment = 'File size must be under 4 MB.'
  }

  return fields
}
