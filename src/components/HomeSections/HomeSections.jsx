// Home sections added in the revamp brief: Selected Work, How We Work, Meet the Founders and the
// closing sprint banner. Copy: src/content/site.js.
import { CASE_STUDIES, FINAL_CTA, FOUNDERS, PRINCIPLES, WHATSAPP_URL } from '../../content/site.js'
import { ArrowRight, WhatsAppIcon } from '../Icons/Icons.jsx'
import './HomeSections.css'

function SectionHead({ eyebrow, title, lead, id }) {
  return (
    <header className="hs-head">
      <p className="hs-eyebrow">{eyebrow}</p>
      <h2 id={id} className="hs-title">
        {title}
      </h2>
      {lead && <p className="hs-lead">{lead}</p>}
    </header>
  )
}

/* ---------- Selected Work ---------- */

export function SelectedWork() {
  return (
    <section className="hs" id="case-studies" aria-labelledby="case-studies-title" data-theme-section="dark">
      <div className="container">
        <SectionHead {...CASE_STUDIES} id="case-studies-title" />
        <ul className="hs-cases">
          {CASE_STUDIES.items.map((c) => (
            <li key={c.client} className="hs-case">
              <div className="hs-case__client">
                <h3>{c.client}</h3>
                <p>{c.sector}</p>
              </div>
              <dl className="hs-case__grid">
                <div>
                  <dt>Challenge</dt>
                  <dd>{c.challenge}</dd>
                </div>
                <div>
                  <dt>What We Built</dt>
                  <dd>{c.built}</dd>
                </div>
                <div className="hs-case__outcome">
                  <dt>Outcome</dt>
                  <dd>{c.outcome}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- How We Work ---------- */

/** The four delivery principles; also used on the service pages. */
export function PrincipleCards() {
  return (
    <ol className="hs-principles">
      {PRINCIPLES.items.map((p, i) => (
        <li key={p.title}>
          <span className="hs-principles__n" aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
          <h3>{p.title}</h3>
          <p>{p.text}</p>
        </li>
      ))}
    </ol>
  )
}

export function HowWeWork() {
  return (
    <section className="hs" id="how-we-work" aria-labelledby="how-we-work-title" data-theme-section="dark">
      <div className="container">
        <SectionHead eyebrow={PRINCIPLES.eyebrow} title={PRINCIPLES.title} id="how-we-work-title" />
        <PrincipleCards />
      </div>
    </section>
  )
}

/* ---------- Meet the Founders ---------- */

export function Founders() {
  return (
    <section className="hs" id="founders" aria-labelledby="founders-title" data-theme-section="light">
      <div className="container">
        <SectionHead {...FOUNDERS} id="founders-title" />
        <ul className="hs-founders">
          {FOUNDERS.people.map((f) => (
            <li key={f.name} className="hs-founder">
              <div className="hs-founder__top">
                {f.photo ? (
                  <img
                    className="hs-founder__avatar hs-founder__avatar--photo"
                    src={f.photo}
                    alt={f.name}
                    loading="lazy"
                    style={{ objectPosition: f.photoPosition }}
                  />
                ) : (
                  <span className="hs-founder__avatar" aria-hidden="true">
                    {f.initials}
                  </span>
                )}
                <div>
                  <h3>{f.name}</h3>
                  <p>{f.role}</p>
                </div>
              </div>
              <ul className="hs-founder__points">
                {f.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- closing banner (home and inner pages) ---------- */

export function FinalCta() {
  return (
    <section className="hs hs-final" aria-labelledby="final-cta-title" data-theme-section="dark">
      <div className="container">
        <div className="hs-final__panel">
          <div>
            <h2 id="final-cta-title">{FINAL_CTA.title}</h2>
            <p>{FINAL_CTA.lead}</p>
          </div>
          <div className="hs-final__actions">
            <a href="/contact" className="btn btn-primary">
              {FINAL_CTA.primary} <ArrowRight />
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="btn btn-outline">
              <WhatsAppIcon size={18} /> {FINAL_CTA.secondary}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
