import { useEffect, useRef } from 'react'
import { ArrowRight } from '../Icons/Icons.jsx'
import ServiceVisual from '../ServiceVisual/ServiceVisual.jsx'
import LogoTransition from '../LogoTransition/LogoTransition.jsx'
import { PILLAR_SERVICES } from '../../services/data.js'
import { SERVICES_HEADER } from '../../content/site.js'
import './Services.css'

function CheckIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="m8 12.5 2.7 2.7L16.5 9.5" />
    </svg>
  )
}

/**
 * Sets --stack-progress (0 → 1) on each card as the NEXT card slides over it,
 * which the CSS uses to shrink and dim the card underneath.
 */
function useStackProgress(listRef) {
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const cards = Array.from(list.children)
    let frame = 0

    const update = () => {
      frame = 0
      cards.forEach((card, i) => {
        const next = cards[i + 1]
        if (!next) return
        const stickyTop = parseFloat(getComputedStyle(card).top) || 0
        const { height } = card.getBoundingClientRect()
        const nextTop = next.getBoundingClientRect().top
        const p = Math.min(1, Math.max(0, (stickyTop + height - nextTop) / height))
        card.style.setProperty('--stack-progress', p.toFixed(3))
      })
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [listRef])
}

export default function Services() {
  const listRef = useRef(null)
  const headerRef = useRef(null)
  useStackProgress(listRef)

  return (
    <section className="services" id="services" data-theme-section="dark">
      {/* coming from the hero: the Build Together mark appears, the page blurs, the heading rises in */}
      <LogoTransition targetRef={headerRef} />
      <div className="container">
        <header className="services__header" ref={headerRef}>
          <p className="services__kicker">{SERVICES_HEADER.eyebrow}</p>
          <h2 className="services__title">{SERVICES_HEADER.title}</h2>
          <div className="services__intro">
            <p>{SERVICES_HEADER.lead}</p>
            <a href="/services" className="btn btn-primary">
              Explore All Services <ArrowRight />
            </a>
          </div>
        </header>

        <ol className="stack" ref={listRef}>
          {PILLAR_SERVICES.map((s, i) => (
            <li className="stack__card" key={s.title} style={{ '--i': i }}>
              <div className="stack__inner">
                <div className="stack__visual">
                  <ServiceVisual variant={s.visual} />
                </div>
                <div className="stack__text">
                  <p className="stack__eyebrow">
                    <span>{String(i + 1).padStart(2, '0')}</span> {s.eyebrow}
                  </p>
                  <h3>{s.title}</h3>
                  <p className="stack__body">{s.summary}</p>
                  <ul className="stack__points">
                    {s.deliverables.map((pt) => (
                      <li key={pt}>
                        <CheckIcon />
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <a href={`/services/${s.slug}`} className="stack__link">
                    {s.link} <ArrowRight size={16} />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
