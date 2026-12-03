// Site footer. Content from the website content brief (FOOTER and CONTACT sections).
// Left out until they exist: Our Work (hidden until real projects), LinkedIn (no address yet),
// Privacy and Terms pages.
import { SERVICES } from '../services/data.js'
import { ArrowRight, WhatsAppIcon } from './Icons.jsx'
import './Footer.css'

const EMAIL = 'mehek@buildtogether.co.in'
const WHATSAPP = 'https://wa.me/919830675002'
const YEAR = new Date().getFullYear()

const COMPANY = [
  { label: 'About', href: '/about' },
  { label: 'Who We Work With', href: '/who-we-work-with' },
  { label: 'Careers', href: '/careers' },
  { label: 'Blog', href: '/blogs' },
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
          <p className="footer__tagline">Simplifying Tech for Visionary Founders</p>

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
                <a href={WHATSAPP} target="_blank" rel="noreferrer">
                  +91 98306 75002
                </a>
              </dd>
            </div>
          </dl>

          <div className="footer__actions">
            <a href="/contact" className="footer__btn footer__btn--primary">
              Book a Free Clarity Session <ArrowRight size={16} />
            </a>
            <a href={WHATSAPP} target="_blank" rel="noreferrer" className="footer__btn">
              <WhatsAppIcon size={18} /> Message us on WhatsApp
            </a>
          </div>
        </div>

        <nav className="footer__col" aria-labelledby="footer-services">
          <h2 id="footer-services">Services</h2>
          <ul>
            {SERVICES.map((s) => (
              <li key={s.slug}>
                <a href={`/services/${s.slug}`}>{s.title}</a>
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
