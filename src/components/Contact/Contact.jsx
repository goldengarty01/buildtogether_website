// /contact: the enquiry form that becomes an ERPNext Lead.
// Wording: headline, intro, email, button from the website content brief (CONTACT section);
// fields, limits and messages from "Build Together CRM Flow Guide" (Table 10, sections 6.4-6.5).
import { useEffect, useState } from 'react'
import Turnstile from '../Turnstile/Turnstile.jsx'
import { ArrowRight, CalendarIcon, MailIcon, WhatsAppIcon } from '../Icons/Icons.jsx'
import { BOOKING_URL, FINAL_CTA, HERO } from '../../content/site.js'
import '../Careers/Careers.css'
import './Contact.css'

const EMAIL = 'mehek@buildtogether.co.in'
const WHATSAPP = 'https://wa.me/919830675002'

// guide Table 10: form field -> Lead field, required, limit
const FIELDS = [
  { name: 'first_name', label: 'First name', required: true, maxLength: 60, autoComplete: 'given-name' },
  { name: 'last_name', label: 'Last name', maxLength: 60, autoComplete: 'family-name' },
  { name: 'company_name', label: 'Company', maxLength: 120, autoComplete: 'organization', wide: true },
  { name: 'email_id', label: 'Email', required: true, maxLength: 140, type: 'email', autoComplete: 'email' },
  { name: 'mobile_no', label: 'Mobile', maxLength: 20, type: 'tel', autoComplete: 'tel' },
  // label from the content brief; stored as a note on the Lead
  { name: 'requirement', label: 'What are you trying to build or fix?', required: true, maxLength: 2000, textarea: true },
]

export default function Contact() {
  const [state, setState] = useState({ sending: false, ok: null, text: '' })
  const [attempt, setAttempt] = useState(0) // a Turnstile token is single-use

  useEffect(() => {
    const previous = document.title
    document.title = 'Contact | Build Together'
    return () => {
      document.title = previous
    }
  }, [])

  // guide 6.5, "Form script"
  const onSubmit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    setState({ sending: true, ok: null, text: 'Sending...' })
    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      const data = await response.json()
      if (data.code === 'NOT_CONFIGURED') {
        // ERPNext not connected yet: hand the message to the visitor's email app instead
        const values = Object.fromEntries(new FormData(form))
        const body = FIELDS.map((f) => `${f.label}: ${values[f.name] || '-'}`).join('\n')
        window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Website enquiry')}&body=${encodeURIComponent(body)}`
        setState({ sending: false, ok: true, text: 'Your email app has opened with your message. Please press Send there.' })
        setAttempt((n) => n + 1)
        return
      }
      setState({ sending: false, ok: data.ok, text: data.ok ? 'Thank you. We have received your enquiry.' : data.message })
      if (data.ok) form.reset()
    } catch {
      setState({ sending: false, ok: false, text: 'We could not send your message. Please try again.' })
    }
    setAttempt((n) => n + 1)
  }

  return (
    <div className="careers contact" data-theme-section="dark">
      <div className="container cr-page contact__layout">
        <header className="contact__intro">
          <h1 className="cr-h1">{HERO.primary}</h1>
          <p className="cr-lead">{FINAL_CTA.lead}</p>
          <ul className="contact__ways" aria-label="Other ways to reach us">
            <li>
              <a href={BOOKING_URL} target="_blank" rel="noreferrer" className="contact__way contact__way--featured">
                <span className="contact__way-icon">
                  <CalendarIcon size={22} />
                </span>
                <span className="contact__way-text">
                  <span className="contact__way-tag">Fastest way to start</span>
                  <strong>Book a 15-min slot</strong>
                  <span>Pick a time on our calendar</span>
                </span>
                <ArrowRight size={18} />
              </a>
            </li>
            <li>
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="contact__way contact__way--whatsapp">
                <span className="contact__way-icon">
                  <WhatsAppIcon size={22} />
                </span>
                <span className="contact__way-text">
                  <strong>WhatsApp</strong>
                  <span>Chat with us directly</span>
                </span>
                <ArrowRight size={18} />
              </a>
            </li>
            <li>
              <a href={`mailto:${EMAIL}`} className="contact__way contact__way--email">
                <span className="contact__way-icon">
                  <MailIcon size={22} />
                </span>
                <span className="contact__way-text">
                  <strong>Email</strong>
                  <span>{EMAIL}</span>
                </span>
                <ArrowRight size={18} />
              </a>
            </li>
          </ul>
        </header>

        <form id="enquiry" className="af-card" onSubmit={onSubmit}>
          <div className="af-grid">
            {FIELDS.map((f) => {
              const id = `enquiry-${f.name}`
              const props = { id, name: f.name, required: f.required, maxLength: f.maxLength, autoComplete: f.autoComplete }
              return (
                <div key={f.name} className={`af-field ${f.wide || f.textarea ? 'af-field--wide' : ''}`}>
                  <label htmlFor={id} className="af-label">
                    {f.label}
                    {f.required && <span className="af-req"> *</span>}
                  </label>
                  {f.textarea ? <textarea {...props} /> : <input {...props} type={f.type || 'text'} />}
                </div>
              )
            })}
          </div>

          {/* guide 6.5: people never see this field, simple bots fill it */}
          <label className="visually-hidden" aria-hidden="true">
            Leave empty
            <input name="website_url" tabIndex={-1} autoComplete="off" />
          </label>

          <Turnstile resetKey={attempt} />

          <button type="submit" className="af-submit" disabled={state.sending}>
            Book My Free Session
          </button>
          <p
            className={`contact__result ${state.ok === true ? 'is-ok' : state.ok === false ? 'is-error' : ''}`}
            role="status"
            aria-live="polite"
          >
            {state.text}
          </p>
        </form>
      </div>
    </div>
  )
}
