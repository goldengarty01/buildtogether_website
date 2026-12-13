// Site footer. Copy from the revamp brief (Section 9: Footer).
import { PILLAR_SERVICES } from '../../services/data.js'
import { EMAIL, FINAL_CTA, FOOTER, WHATSAPP_LABEL, WHATSAPP_URL } from '../../content/site.js'
import { ArrowRight, WhatsAppIcon } from '../Icons/Icons.jsx'
import './Footer.css'

const YEAR = new Date().getFullYear()

const COMPANY = [
  { label: 'Case Studies', href: '/#case-studies' },
  { label: 'How We Work', href: '/#how-we-work' },
  { label: 'Founders', href: '/#founders' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <a href="/" className="footer__logo" aria-label="Build Together home">
            <span className="nav__mark" aria-hidden="true">
              <span />
              <span />
            </span>
            Build Together
          </a>
          <p className="footer__tagline">{FOOTER.tagline}</p>

          <dl className="footer__contact">
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </dd>
            </div>
            <div>
              <dt>WhatsApp</dt>
              <dd>
                <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
                  {WHATSAPP_LABEL}
                </a>
              </dd>
            </div>
          </dl>

          <div className="footer__actions">
            <a href="/contact" className="footer__btn footer__btn--primary">
              {FINAL_CTA.primary} <ArrowRight size={16} />
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="footer__btn">
              <WhatsAppIcon size={18} /> {FINAL_CTA.secondary}
            </a>
          </div>
        </div>

        <nav className="footer__col" aria-labelledby="footer-services">
          <h2 id="footer-services">Services</h2>
          <ul>
            {PILLAR_SERVICES.map((s) => (
              <li key={s.slug}>
                <a href={`/services/${s.slug}`}>{s.short}</a>
              </li>
            ))}
            <li>
              <a href="/services" className="footer__all">
                All services <ArrowRight size={14} />
              </a>
            </li>
          </ul>
        </nav>

        <nav className="footer__col" aria-labelledby="footer-company">
          <h2 id="footer-company">Company</h2>
          <ul>
            {COMPANY.map((l) => (
              <li key={l.label}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="container footer__bottom">
        <p>© {YEAR} Build Together. All rights reserved.</p>
      </div>
    </footer>
  )
}
