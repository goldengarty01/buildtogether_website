import { useEffect, useState } from 'react'
import { ArrowRight, WhatsAppIcon } from '../Icons/Icons.jsx'
import { HERO, WHATSAPP_URL } from '../../content/site.js'
import './Hero.css'

// "Systems connecting" loop, rendered from tools/hero-video/hero-animation.html (no AI, no stock).
// Phones get a lighter 720p file; it's cropped to the right of centre where the panels are.
const POSTER = '/videos/hero-systems-poster.jpg'
const videos = {
  desktop: { webm: '/videos/hero-systems-1080.webm', mp4: '/videos/hero-systems-1080.mp4', poster: POSTER },
  mobile: { mp4: '/videos/hero-systems-720.mp4', poster: POSTER },
}

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

function HeroBackground() {
  const isMobile = useMediaQuery('(max-width: 768px)')
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const { webm, mp4, poster } = isMobile ? videos.mobile : videos.desktop

  return (
    <div className="hero__media" aria-hidden="true">
      {reduceMotion ? (
        poster && <img src={poster} alt="" />
      ) : (
        // key forces a fresh <video> when switching between desktop and mobile sources
        <video key={mp4} autoPlay muted loop playsInline preload="auto" poster={poster}>
          {webm && <source src={webm} type="video/webm" />}
          <source src={mp4} type="video/mp4" />
        </video>
      )}
      <div className="hero__overlay" />
    </div>
  )
}

export default function Hero() {
  return (
    <section className="hero" id="top" data-theme-section="dark">
      <HeroBackground />

      <div className="container hero__content">
        <p className="hero__steps glass">
          {HERO.badge.map((item, i) => (
            <span key={item} className="hero__step" style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
              {item}
              {i < HERO.badge.length - 1 && <span className="hero__dot" aria-hidden="true">•</span>}
            </span>
          ))}
        </p>

        <h1 className="hero__title reveal" style={{ animationDelay: '0.5s' }}>
          ERPNext &amp; <span className="hero__accent">Live Business Intelligence</span> for Growing Enterprises
        </h1>

        <p className="hero__lead reveal" style={{ animationDelay: '0.65s' }}>
          {HERO.lead}
        </p>

        <div className="hero__actions reveal" style={{ animationDelay: '0.8s' }}>
          <a href="/contact" className="btn btn-primary">
            {HERO.primary} <ArrowRight />
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="btn btn-outline">
            <WhatsAppIcon size={18} /> {HERO.secondary}
          </a>
        </div>

        <ul className="hero__trust reveal" style={{ animationDelay: '0.95s' }} aria-label="Why Build Together">
          {HERO.trust.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
