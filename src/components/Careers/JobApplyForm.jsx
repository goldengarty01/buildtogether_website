// The HRMS "Job Application" web form, rendered field by field from APPLICATION_FORM.
// Labels and required flags are Frappe's; Link dropdowns are filled from Frappe.
import { useEffect, useRef, useState } from 'react'
import { applyToJob, getOptions } from '../../careers/api.js'
import { validateApplication } from '../../careers/validate.js'
import { APPLICATION_FORM, RESUME_EXTENSIONS, RESUME_MAX_BYTES } from '../../careers/contract.js'
import { fileSize } from '../../careers/format.js'
import { navigate } from '../../router.js'
import { CloseIcon, FileIcon, SendIcon, UploadIcon } from '../Icons/Icons.jsx'
import Turnstile from '../Turnstile/Turnstile.jsx'

function checkFile(file) {
  if (!RESUME_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext))) return 'Please upload a PDF or DOCX file.'
  if (file.size > RESUME_MAX_BYTES) return 'File size must be under 4 MB.'
  return null
}

function Attach({ field, file, onFile, error }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const id = `apply-${field.fieldname}`
  const pick = (f) => f && onFile(f, checkFile(f))
  const remove = () => {
    if (inputRef.current) inputRef.current.value = ''
    onFile(null, null)
  }

  return (
    <div className={`af-field af-field--wide ${error ? 'has-error' : ''}`}>
      <span className="af-label" id={`${id}-label`}>
        {field.label}
      </span>
      {!file ? (
        <label
          htmlFor={id}
          className={`af-drop ${dragging ? 'is-dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            pick(e.dataTransfer.files?.[0])
          }}
        >
          <span className="af-drop__icon">
            <UploadIcon />
          </span>
          <span className="af-drop__text">
            <strong>Click to upload</strong> or drag and drop
          </span>
          <span className="af-drop__hint">PDF, DOCX (Max. 4MB)</span>
        </label>
      ) : (
        <div className="af-file">
          <span className="af-file__info">
            <FileIcon />
            <span className="af-file__name">{file.name}</span>
            <span className="af-file__size">({fileSize(file.size)})</span>
          </span>
          <button type="button" className="af-file__remove" onClick={remove} aria-label="Remove">
            <CloseIcon />
          </button>
        </div>
      )}
      <input
        ref={inputRef}
        id={id}
        className="visually-hidden"
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        aria-labelledby={`${id}-label`}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => pick(e.target.files?.[0])}
      />
      {error && (
        <p className="af-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

/** One Frappe field: Data / Link / Text / Currency. */
function Field({ field, error, options, defaultValue }) {
  const id = `apply-${field.fieldname}`
  const common = {
    id,
    name: field.fieldname,
    required: Boolean(field.reqd),
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
  }

  let control
  if (field.fieldtype === 'Text') control = <textarea {...common} />
  else if (field.fieldtype === 'Link')
    control = (
      <div className="af-select">
        <select {...common} defaultValue={defaultValue || ''} key={defaultValue || ''}>
          <option value="" />
          {(options || []).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
    )
  else if (field.fieldtype === 'Currency') control = <input {...common} type="number" min="0" step="any" inputMode="decimal" />
  else {
    const type = field.options === 'Email' ? 'email' : field.options === 'Phone' ? 'tel' : 'text'
    const autoComplete = { applicant_name: 'name', email_id: 'email', phone_number: 'tel' }[field.fieldname]
    control = <input {...common} type={type} autoComplete={autoComplete} />
  }

  const wide = field.fieldtype === 'Text' || field.fieldname === 'resume_link'
  return (
    <div className={`af-field ${wide ? 'af-field--wide' : ''} ${error ? 'has-error' : ''}`}>
      <label htmlFor={id} className="af-label">
        {field.label}
        {field.reqd ? <span className="af-req"> *</span> : null}
      </label>
      {control}
      {error && (
        <p className="af-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

/** APPLICATION_FORM split at its section breaks: [{ title, fields }] */
const SECTIONS = APPLICATION_FORM.reduce(
  (out, f) => {
    if (f.section) out.push({ title: f.section, fields: [] })
    else out[out.length - 1].fields.push(f)
    return out
  },
  [{ title: null, fields: [] }],
)

export default function JobApplyForm({ job }) {
  const formRef = useRef(null)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [sending, setSending] = useState(false)
  const [resume, setResume] = useState(null)
  const [options, setOptions] = useState({})
  const [attempt, setAttempt] = useState(0) // a Turnstile token is single-use; re-render it after each try

  useEffect(() => {
    let live = true
    getOptions().then((res) => live && res.ok && setOptions(res.data))
    return () => {
      live = false
    }
  }, [])

  const clearError = (name) => {
    if (!errors[name]) return
    setErrors((prev) => {
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  const onResume = (file, error) => {
    setResume(error ? null : file)
    setErrors((prev) => {
      const next = { ...prev }
      if (error) next.resume_attachment = error
      else delete next.resume_attachment
      return next
    })
  }

  const showErrors = (fields, message) => {
    setErrors(fields)
    setFormError(message)
    const first = Object.keys(fields)[0]
    if (!first) return
    requestAnimationFrame(() => {
      const el = formRef.current?.querySelector(`#apply-${first}`)
      el?.focus({ preventScroll: true })
      ;(el?.closest('.af-field') || el)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    })
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (sending) return
    const form = new FormData(e.currentTarget)

    // honeypot: real people never see or fill this field
    if (form.get('company_website')) return
    form.delete('company_website')
    if (resume) form.set('resume_attachment', resume)

    const fields = validateApplication(Object.fromEntries(form))
    if (Object.keys(fields).length) return showErrors(fields, '')

    form.set('job_title', job.name)
    setSending(true)
    setErrors({})
    setFormError('')
    const res = await applyToJob(form)
    setSending(false)

    if (!res.ok) {
      setAttempt((n) => n + 1)
      return showErrors(res.error?.fields || {}, res.error?.message || '')
    }

    navigate(`/careers/${job.route}/applied`, { jobTitle: job.job_title })
  }

  const renderField = (f) =>
    f.fieldtype === 'Attach' ? (
      <Attach key={f.fieldname} field={f} file={resume} onFile={onResume} error={errors[f.fieldname]} />
    ) : (
      <Field
        key={f.fieldname}
        field={f}
        error={errors[f.fieldname]}
        options={options[f.fieldname]}
        // the opening's own currency, as stored on the Job Opening
        defaultValue={f.fieldname === 'currency' ? job.currency : undefined}
      />
    )

  return (
    <form
      ref={formRef}
      className="af-card"
      onSubmit={onSubmit}
      onChange={(e) => clearError(e.target.name)}
      noValidate
    >
      {SECTIONS.map((s, i) =>
        s.title ? (
          <fieldset className="af-section" key={i}>
            <legend className="af-section__title">{s.title}</legend>
            <div className="af-grid af-grid--3">{s.fields.map(renderField)}</div>
          </fieldset>
        ) : (
          <div className="af-grid" key={i}>
            {s.fields.map(renderField)}
          </div>
        ),
      )}

      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="apply-company_website">company_website</label>
        <input id="apply-company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Turnstile resetKey={attempt} />

      <p className="af-form-error" role="alert">
        {formError}
      </p>

      <button type="submit" className="af-submit" disabled={sending}>
        {sending ? (
          'Submitting...'
        ) : (
          <>
            <SendIcon /> Submit Application
          </>
        )}
      </button>
    </form>
  )
}
