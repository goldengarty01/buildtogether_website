// "Who We Work With": the revamp brief's three audiences (copy in src/content/site.js).
import { WHO } from '../../content/site.js'
import './WhoWeWorkWith.css'

export default function WhoWeWorkWith() {
  return (
    <section className="who" id="who-we-work-with" data-theme-section="light">
      <div className="container">
        <p className="who__kicker">{WHO.eyebrow}</p>
        <h2 className="who__title">{WHO.title}</h2>

        <ul className="who__grid">
          {WHO.items.map((s, i) => (
            <li className="who__card glass" key={s.title}>
              {/* glass illustration: colour glows behind a frosted icon tile and a tilted back tile */}
              <div className="who__visual" style={{ '--c1': s.colors[0], '--c2': s.colors[1] }} aria-hidden="true">
                <span className="who__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="who__glow who__glow--1" />
                <span className="who__glow who__glow--2" />
                <span className="who__pane who__pane--back" />
                <span className="who__pane who__pane--front">
                  <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d={s.icon} />
                  </svg>
                </span>
              </div>
              <div className="who__body">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
