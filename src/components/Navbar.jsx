import { useEffect, useState } from 'react'
import { ArrowRight, ChevronDown, MenuIcon } from './Icons.jsx'
import { SERVICES } from '../services/data.js'
import { AUDIENCES, SECTORS } from '../audiences/data.js'
import { POSTS } from '../blog/posts.js'
import './Navbar.css'

const links = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Services', href: '/services', mega: 'services' },
  { label: 'Who We Work With', href: '/who-we-work-with', mega: 'who' },
  { label: 'Blogs', href: '/blogs', mega: 'blogs' },
  { label: 'Careers', href: '/careers' },
]

// "/careers", "/services" etc. stay highlighted on their sub-pages too
const isActive = (href, path) => href === path || (href !== '/' && !href.includes('#') && path.startsWith(`${href}/`))

/* small line icons for the services panel, one per service */
function Svg({ children }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

const SERVICE_ICONS = {
  // a route with milestones
  'tech-roadmap': (
    <Svg>
      <circle cx="5" cy="18" r="2" />
      <circle cx="19" cy="6" r="2" />
      <path d="M7 18h6a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h6" />
    </Svg>
  ),
  // code brackets on a screen
  'product-development': (
    <Svg>
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="m10 9-2 2 2 2M14 9l2 2-2 2M8 21h8" />
    </Svg>
  ),
  // sparkle
  'ai-enablement': (
    <Svg>
      <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8Z" />
      <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z" />
    </Svg>
  ),
  // connected steps
  automation: (
    <Svg>
      <rect x="3" y="3" width="7" height="6" rx="1.5" />
      <rect x="14" y="15" width="7" height="6" rx="1.5" />
      <path d="M6.5 9v3a3 3 0 0 0 3 3h4.5M17.5 15v-3a3 3 0 0 0-3-3H10" />
    </Svg>
  ),
  // bar chart
  'data-insights': (
    <Svg>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </Svg>
  ),
  // two speech bubbles
  'tech-mentorship': (
    <Svg>
      <path d="M4 5h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
      <path d="M18 9h2a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-4-3h-3" />
    </Svg>
  ),
}

function LineIcon({ d }) {
  return (
    <Svg>
      <path d={d} />
    </Svg>
  )
}

// what each panel shows: groups of links, each with an icon or a thumbnail
const MENUS = {
  services: [
    {
      cols: 3,
      items: SERVICES.map((s) => ({ href: `/services/${s.slug}`, label: s.title, icon: SERVICE_ICONS[s.slug] })),
    },
  ],
  who: [
    {
      label: 'Who we work with',
      cols: 1,
      items: AUDIENCES.map((a) => ({ href: `/who-we-work-with/${a.slug}`, label: a.title, icon: <LineIcon d={a.icon} /> })),
    },
    {
      label: 'Sectors we work in',
      cols: 3,
      secondary: true,
      items: SECTORS.map((s) => ({ href: `/who-we-work-with/${s.slug}`, label: s.title, icon: <LineIcon d={s.icon} /> })),
    },
  ],
  blogs: [
    {
      cols: 3,
      items: POSTS.map((p) => ({ href: `/blogs/${p.slug}`, label: p.title, image: p.image })),
    },
  ],
}

/** Full-width panel that opens under the bar on hover or keyboard focus. */
function MegaMenu({ menu, path, onNavigate }) {
  const groups = MENUS[menu]
  return (
    <div className="nav__mega">
      <div className={`container nav__mega-inner ${groups.length > 1 ? 'has-groups' : ''}`}>
        {groups.map((g, gi) => (
          <div key={gi} className={`nav__mega-group ${g.secondary ? 'is-secondary' : ''}`}>
            {g.label && <p className="nav__mega-label">{g.label}</p>}
            <ul className="nav__mega-grid" style={{ '--cols': g.cols }}>
              {g.items.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className={path === item.href ? 'is-current' : ''} onClick={onNavigate}>
                    {item.image ? (
                      <span className="nav__mega-thumb">
                        <img src={item.image} alt="" loading="lazy" />
                      </span>
                    ) : (
                      <span className="nav__mega-icon">{item.icon}</span>
                    )}
                    <span className="nav__mega-text">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Navbar({ path }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  // after a click in the panel, keep it shut until the pointer leaves (the page changes under it)
  const [megaShut, setMegaShut] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const shutMega = (e) => {
    setMegaShut(true)
    e.currentTarget.blur()
  }

  return (
    <header className={`nav ${scrolled || mobileOpen ? 'nav--solid' : ''}`}>
      <div className="container nav__inner">
        <a href="/" className="nav__logo" aria-label="Build Together home">
          <span className="nav__mark" aria-hidden="true">
            <span />
            <span />
          </span>
          Build Together
        </a>

        <nav
          className={`nav__links ${mobileOpen ? 'is-open' : ''}`}
          aria-label="Main"
          onClick={(e) => e.target.closest('a') && setMobileOpen(false)}
        >
          {links.map((link) =>
            link.mega ? (
              <div
                className={`nav__item nav__item--dropdown nav__item--mega ${megaShut ? 'is-shut' : ''}`}
                key={link.label}
                onMouseLeave={() => setMegaShut(false)}
              >
                <a
                  href={link.href}
                  className={`nav__link ${isActive(link.href, path) ? 'is-active' : ''}`}
                  aria-current={link.href === path ? 'page' : undefined}
                  aria-haspopup="true"
                  onClick={shutMega}
                >
                  {link.label} <ChevronDown />
                </a>
                <MegaMenu menu={link.mega} path={path} onNavigate={shutMega} />
              </div>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className={`nav__link ${isActive(link.href, path) ? 'is-active' : ''}`}
                aria-current={link.href === path ? 'page' : undefined}
              >
                {link.label}
              </a>
            ),
          )}
          <a href="/contact" className="btn btn-primary nav__cta">
            Book a Call <ArrowRight size={16} />
          </a>
        </nav>

        <button
          className="nav__toggle"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((o) => !o)}
        >
          <MenuIcon open={mobileOpen} />
        </button>
      </div>
    </header>
  )
}
