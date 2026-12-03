// /who-we-work-with (overview) and /who-we-work-with/<slug> (one page per audience or sector).
// Content: src/audiences/data.js. Layout and styles shared with the service pages.
import { AUDIENCES, SECTORS, WHO_INTRO, isAudience, whoBySlug } from '../audiences/data.js'
import { SERVICES_INTRO, serviceBySlug } from '../services/data.js'
import { ArrowRight } from './Icons.jsx'
import { Cta, HowItWorks, ServicePhoto, WhyUs } from './ServicePages.jsx'
import useTitle from '../hooks/useTitle.js'
import './ServicePages.css'
import './AudiencePages.css'

const BASE = '/who-we-work-with'

export function LineIcon({ d, size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

function SectorGrid({ items, current }) {
  return (
    <ul className="aw-sectors">
      {items.map((s) => (
        <li key={s.slug}>
          <a href={`${BASE}/${s.slug}`} className={current === s.slug ? 'is-current' : ''}>
            <span className="aw-sectors__icon">
              <LineIcon d={s.icon} />
            </span>
            <span>
              <strong>{s.title}</strong>
              <small>{s.summary}</small>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/* ---------- /who-we-work-with ---------- */

export function WhoOverview() {
  useTitle('Who We Work With | Build Together')
  return (
    <div className="sv" data-theme-section="dark">
      <section className="sv-hero">
        <div className="container sv-hero__grid">
          <div>
            <p className="sv-kicker">Who We Work With</p>
            <h1 className="sv-h1">{WHO_INTRO.title}</h1>
            <p className="sv-lead">
              Whether you’re launching your first product or modernizing a business that’s been running for
              generations, we shape the technology around your world.
            </p>
            <div className="sv-actions">
              <a href="/contact" className="btn btn-primary">
                Book a Free Clarity Session <ArrowRight />
              </a>
            </div>
          </div>
          <ServicePhoto slug="who" alt="" visuals={['automation', 'product']} photo={false} className="sv-hero__photo" />
        </div>
      </section>

      <section className="sv-section" aria-labelledby="who-title">
        <div className="container">
          <h2 id="who-title" className="sv-h2">
            Who we work with
          </h2>
          <ul className="sv-cards">
            {AUDIENCES.map((a) => (
              <li className="sv-card" key={a.slug}>
                <ServicePhoto slug={a.slug} alt="" visuals={[a.visual]} photo={false} className="sv-card__photo" />
                <div className="sv-card__body">
                  <h3>{a.title}</h3>
                  <p>{a.summary}</p>
                  <a href={`${BASE}/${a.slug}`} className="sv-link">
                    Learn more <ArrowRight size={16} />
                    <span className="visually-hidden"> about {a.title}</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sv-section" aria-labelledby="sectors-title">
        <div className="container">
          <h2 id="sectors-title" className="sv-h2">
            Sectors we work in
          </h2>
          <SectorGrid items={SECTORS} />
        </div>
      </section>

      <HowItWorks />
      <Cta text={SERVICES_INTRO.closing} />
    </div>
  )
}

/* ---------- /who-we-work-with/<slug> ---------- */

function ServiceLinks({ items }) {
  return (
    <ul className="sv-more">
      {items.map(({ service, text }) => {
        const s = serviceBySlug(service)
        if (!s) return null
        return (
          <li key={service}>
            <a href={`/services/${s.slug}`}>
              <ServicePhoto slug={s.slug} alt="" visuals={[s.visual]} className="sv-more__photo" />
              <span>
                <strong>{s.title}</strong>
                <small>{text || s.summary}</small>
              </span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}

export function WhoDetail({ slug }) {
  const item = whoBySlug(slug)
  useTitle(item ? `${item.title} | Build Together` : 'Who We Work With | Build Together')

  if (!item) {
    return (
      <div className="sv" data-theme-section="dark">
        <section className="sv-hero">
          <div className="container">
            <h1 className="sv-h1">This page doesn’t exist</h1>
            <a href={BASE} className="btn btn-primary">
              Who we work with <ArrowRight />
            </a>
          </div>
        </section>
      </div>
    )
  }

  const audience = isAudience(item)
  return (
    <div className="sv" data-theme-section="dark">
      <section className="sv-hero">
        <div className="container">
          <nav className="sv-crumbs" aria-label="Breadcrumb">
            <a href={BASE}>Who We Work With</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{item.short || item.title}</span>
          </nav>
          <div className="sv-hero__grid">
            <div>
              {!audience && (
                <p className="sv-kicker aw-kicker">
                  <LineIcon d={item.icon} size={20} /> Sector
                </p>
              )}
              <h1 className="sv-h1">{item.title}</h1>
              <p className="sv-lead sv-lead--strong">{item.summary}</p>
              <div className="sv-actions">
                <a href="/contact" className="btn btn-primary">
                  Book a Free Clarity Session <ArrowRight />
                </a>
                <a href={BASE} className="btn">
                  Who we work with
                </a>
              </div>
            </div>
            <ServicePhoto slug={item.slug} alt="" visuals={[item.visual]} photo={false} className="sv-hero__photo" />
          </div>
        </div>
      </section>

      {audience ? (
        <section className="sv-section" aria-labelledby="fit-title">
          <div className="container">
            <h2 id="fit-title" className="sv-h2">
              Services that fit
            </h2>
            <ServiceLinks items={item.services.map((service) => ({ service }))} />
          </div>
        </section>
      ) : (
        <>
          <section className="sv-section" aria-labelledby="challenges-title">
            <div className="container">
              <h2 id="challenges-title" className="sv-h2">
                Common challenges
              </h2>
              <ul className="sv-gets aw-challenges">
                {item.challenges.map((c) => (
                  <li key={c}>
                    <span className="aw-dot" aria-hidden="true" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="sv-section" aria-labelledby="help-title">
            <div className="container">
              <h2 id="help-title" className="sv-h2">
                How we help
              </h2>
              <ServiceLinks items={item.help} />
            </div>
          </section>
        </>
      )}

      <HowItWorks />
      {audience && <WhyUs />}

      <section className="sv-section" aria-labelledby="sectors-title">
        <div className="container">
          <h2 id="sectors-title" className="sv-h2">
            {audience ? 'Sectors we work in' : 'Other sectors'}
          </h2>
          <SectorGrid items={audience ? SECTORS : SECTORS.filter((s) => s.slug !== item.slug)} />
        </div>
      </section>

      <Cta text={SERVICES_INTRO.closing} />
    </div>
  )
}
