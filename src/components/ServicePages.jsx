// /services (overview) and /services/<slug> (one page per service).
// Content: src/services/data.js (all from the website content brief).
import { useEffect, useRef, useState } from 'react'
import { HOW_IT_WORKS, SERVICES, SERVICES_INTRO, WHY_US, photoOf, serviceBySlug } from '../services/data.js'
import { ArrowRight, CheckIcon } from './Icons.jsx'
import ServiceVisual from './ServiceVisual.jsx'
import useTitle from '../hooks/useTitle.js'
import './ServicePages.css'

// Illustration drawn at a fixed design width, then scaled to fit whatever box it sits in
// (big header image, card, or small thumbnail).
const DESIGN_WIDTH = 520

export function Illustration({ visuals }) {
  const boxRef = useRef(null)
  const artRef = useRef(null)

  useEffect(() => {
    const box = boxRef.current
    const art = artRef.current
    if (!box || !art) return
    const fit = () => {
      const scale = Math.min((box.clientWidth * 0.86) / art.offsetWidth, (box.clientHeight * 0.84) / art.offsetHeight)
      art.style.transform = `translate(-50%, -50%) scale(${scale})`
    }
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    ro.observe(art)
    fit()
    return () => ro.disconnect()
  }, [])

  return (
    <div className="sv-illus" ref={boxRef}>
      <div
        className={`sv-illus__art ${visuals.length > 1 ? 'is-layered' : ''}`}
        ref={artRef}
        style={{ width: visuals.length > 1 ? DESIGN_WIDTH * 1.25 : DESIGN_WIDTH }}
      >
        {visuals.map((v) => (
          <div key={v} className="sv-illus__layer">
            <ServiceVisual variant={v} />
          </div>
        ))}
      </div>
    </div>
  )
}

/** A photo from public/images/services if one is added, otherwise the service's illustration.
 *  `photo={false}` goes straight to the illustration (pages that have no photo slot). */
export function ServicePhoto({ slug, alt, visuals, className = '', photo = true }) {
  const [hasPhoto, setHasPhoto] = useState(photo)
  return (
    <figure className={`sv-photo ${className}`} role="img" aria-label={alt || undefined}>
      {hasPhoto ? (
        <img src={photoOf(slug)} alt="" loading="lazy" onError={() => setHasPhoto(false)} />
      ) : (
        <Illustration visuals={visuals} />
      )}
    </figure>
  )
}

export function Cta({ text }) {
  return (
    <section className="sv-cta">
      <div className="container sv-cta__inner">
        <p>{text}</p>
        <a href="/contact" className="btn btn-primary">
          Book a Free Clarity Session <ArrowRight />
        </a>
      </div>
    </section>
  )
}

export function HowItWorks() {
  return (
    <section className="sv-section" aria-labelledby="how-title">
      <div className="container">
        <h2 id="how-title" className="sv-h2">
          How it works
        </h2>
        <ol className="sv-steps">
          {HOW_IT_WORKS.map((s, i) => (
            <li key={s.title}>
              <span className="sv-steps__n" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function WhyUs() {
  return (
    <section className="sv-section" aria-labelledby="why-title">
      <div className="container">
        <h2 id="why-title" className="sv-h2">
          Why Build Together
        </h2>
        <ul className="sv-why">
          {WHY_US.map((w) => (
            <li key={w.title}>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ServiceCard({ s }) {
  return (
    <li className="sv-card">
      <ServicePhoto slug={s.slug} alt={s.photoAlt} visuals={[s.visual]} className="sv-card__photo" />
      <div className="sv-card__body">
        <h3>{s.title}</h3>
        <p>{s.summary}</p>
        <a href={`/services/${s.slug}`} className="sv-link">
          Learn more <ArrowRight size={16} />
          <span className="visually-hidden"> about {s.title}</span>
        </a>
      </div>
    </li>
  )
}

/* ---------- /services ---------- */

export function ServicesOverview() {
  useTitle('Services | Build Together')
  return (
    <div className="sv" data-theme-section="dark">
      <section className="sv-hero">
        <div className="container sv-hero__grid">
          <div>
            <p className="sv-kicker">Services</p>
            <h1 className="sv-h1">{SERVICES_INTRO.title}</h1>
            <p className="sv-lead">{SERVICES_INTRO.lead}</p>
            <div className="sv-actions">
              <a href="/contact" className="btn btn-primary">
                Book a Free Clarity Session <ArrowRight />
              </a>
            </div>
          </div>
          <ServicePhoto slug="overview" alt="Product dashboard and code, side by side" visuals={['data', 'product']} className="sv-hero__photo" />
        </div>
      </section>

      <section className="sv-section" aria-label="All services">
        <div className="container">
          <ul className="sv-cards">
            {SERVICES.map((s) => (
              <ServiceCard key={s.slug} s={s} />
            ))}
          </ul>
        </div>
      </section>

      <HowItWorks />
      <Cta text={SERVICES_INTRO.closing} />
    </div>
  )
}

/* ---------- /services/<slug> ---------- */

export function ServiceDetail({ slug }) {
  const s = serviceBySlug(slug)
  useTitle(s ? `${s.title} | Build Together` : 'Services | Build Together')

  if (!s) {
    return (
      <div className="sv" data-theme-section="dark">
        <section className="sv-hero">
          <div className="container">
            <h1 className="sv-h1">This service page doesn’t exist</h1>
            <a href="/services" className="btn btn-primary">
              All services <ArrowRight />
            </a>
          </div>
        </section>
      </div>
    )
  }

  const others = SERVICES.filter((o) => o.slug !== s.slug)
  return (
    <div className="sv" data-theme-section="dark">
      <section className="sv-hero">
        <div className="container">
          <nav className="sv-crumbs" aria-label="Breadcrumb">
            <a href="/services">Services</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{s.short}</span>
          </nav>
          <div className="sv-hero__grid">
            <div>
              <h1 className="sv-h1">{s.title}</h1>
              <p className="sv-lead sv-lead--strong">{s.summary}</p>
              <p className="sv-lead">{s.body}</p>
              <div className="sv-actions">
                <a href="/contact" className="btn btn-primary">
                  Book a Free Clarity Session <ArrowRight />
                </a>
                <a href="/services" className="btn">
                  All services
                </a>
              </div>
            </div>
            <ServicePhoto slug={s.slug} alt={s.photoAlt} visuals={[s.visual]} className="sv-hero__photo" />
          </div>
        </div>
      </section>

      <section className="sv-section" aria-labelledby="get-title">
        <div className="container">
          <h2 id="get-title" className="sv-h2">
            What you get
          </h2>
          <ul className="sv-gets">
            {s.deliverables.map((d) => (
              <li key={d}>
                <CheckIcon size={20} />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <HowItWorks />

      <WhyUs />

      <section className="sv-section" aria-labelledby="more-title">
        <div className="container">
          <h2 id="more-title" className="sv-h2">
            Other services
          </h2>
          <ul className="sv-more">
            {others.map((o) => (
              <li key={o.slug}>
                <a href={`/services/${o.slug}`}>
                  <ServicePhoto slug={o.slug} alt="" visuals={[o.visual]} className="sv-more__photo" />
                  <span>
                    <strong>{o.title}</strong>
                    <small>{o.summary}</small>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Cta text={SERVICES_INTRO.closing} />
    </div>
  )
}
