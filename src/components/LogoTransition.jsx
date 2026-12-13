import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './LogoTransition.css'

/*
 * Quick hand-off from the hero to a section heading (`targetRef`), about 1.5 s, started
 * automatically when the heading scrolls into view (scrolling is never taken over):
 *   1. the page behind blurs and dims, the Build Together mark pops up in the middle;
 *   2. the mark zooms in, its two squares turn from solid into windows: through them the page
 *      is sharp, around them it stays blurred;
 *   3. the camera flies into the first square until it covers the screen, and the heading has
 *      risen into place.
 * Scrolling back above the heading resets it so it can play again. Reduced motion, or a heading
 * already on screen when the page opens: no overlay, the heading is simply shown.
 */

const DURATION = 1500
const REVEAL_AT = 0.42 // fraction of DURATION when the heading starts rising
const BOX = 26 // the mark in its own units, same proportions as .nav__mark
const SQ = 15
const SQ2 = BOX - SQ

const clamp = (v) => Math.min(1, Math.max(0, v))
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export default function LogoTransition({ targetRef }) {
  const [playing, setPlaying] = useState(false)
  const parts = useRef({})
  const set = (name) => (el) => {
    parts.current[name] = el
  }

  // trigger: heading scrolls into view
  useEffect(() => {
    const heading = targetRef.current
    if (!heading) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      heading.classList.add('is-revealed')
      return
    }
    heading.classList.add('reveal-pending')
    let played = false
    let frame = 0

    const check = (onLoad = false) => {
      frame = 0
      const r = heading.getBoundingClientRect()
      const vh = window.innerHeight
      if (!played && r.top < vh * 0.62 && r.bottom > 0) {
        played = true
        // already on screen when the page opens (tall screens): show it, no zoom over the hero
        if (onLoad) heading.classList.add('is-revealed')
        else setPlaying(true)
      } else if (played && r.top > vh) {
        // back above it: reset so it plays again next time
        played = false
        heading.classList.remove('is-revealed')
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => check())
    }
    check(true)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      heading.classList.remove('reveal-pending', 'is-revealed')
    }
  }, [targetRef])

  // the zoom itself, one rAF loop while playing
  useEffect(() => {
    if (!playing) return
    const heading = targetRef.current
    const p = parts.current
    let raf = 0
    let revealed = false
    let start = 0
    // the zoom aims at the heading's title, so the windows open onto it (followed if the page moves)
    const title = heading?.querySelector('h1, h2, h3') || heading

    const draw = (now) => {
      start ||= now
      const t = clamp((now - start) / DURATION)
      const vw = window.innerWidth
      const vh = window.innerHeight
      const tr = title.getBoundingClientRect()
      const fx = Math.min(vw * 0.7, Math.max(vw * 0.3, tr.left + Math.min(tr.width, vw * 0.8) / 2))
      const fy = Math.min(vh * 0.7, Math.max(vh * 0.3, tr.top + tr.height / 2))

      // 1. pop in (t 0-0.2), 2-3. zoom (t 0.28-0.95), exponential so the fly-in feels constant
      const pop = smooth(0, 0.2, t)
      const z = smooth(0.28, 0.95, t)
      const s0 = (Math.min(vw, vh) < 600 ? 2.4 : 3) * (0.7 + 0.3 * pop)
      const sEnd = (Math.max(vw, vh) * 1.3) / SQ
      const s = s0 * Math.pow(sEnd / s0, z)

      // the mark pops up mid-screen and travels to the title while zooming; the point of the mark
      // held there moves from the mark's centre into square 1, so the camera ends inside it
      const k = smooth(0, 0.6, z)
      const a = BOX / 2 + (SQ / 2 - BOX / 2) * k
      const cx = vw / 2 + (fx - vw / 2) * k
      const cy = vh / 2 + (fy - vh / 2) * k
      const size = SQ * s
      const sq = [
        [cx - a * s, cy - a * s],
        [cx + (SQ2 - a) * s, cy + (SQ2 - a) * s],
      ]
      const radius = Math.min(2 * s, 8)

      // squares: solid -> outlined windows -> gone
      const solid = 1 - smooth(0.3, 0.46, t)
      const outline = smooth(0.3, 0.4, t) * (1 - smooth(0.55, 0.72, t))
      sq.forEach(([x, y], i) => {
        const el = p[`sq${i}`]
        el.setAttribute('x', x)
        el.setAttribute('y', y)
        el.setAttribute('width', size)
        el.setAttribute('height', size)
        el.setAttribute('rx', radius)
        el.style.fillOpacity = solid
        el.style.strokeOpacity = outline
        el.style.opacity = pop
      })
      p.svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`)

      // veil (blur + dim) with the two squares cut out: sharp page through the windows
      const v = p.veil.style
      v.opacity = smooth(0, 0.16, t)
      v.maskSize = v.webkitMaskSize = `100% 100%, ${size}px ${size}px, ${size}px ${size}px`
      v.maskPosition = v.webkitMaskPosition = `0 0, ${sq[0][0]}px ${sq[0][1]}px, ${sq[1][0]}px ${sq[1][1]}px`

      // name under the small mark, gone as the zoom starts
      p.name.style.opacity = pop * (1 - smooth(0.26, 0.36, t))
      p.name.style.left = `${cx}px`
      p.name.style.transform = `translate(-50%, ${cy + (BOX / 2) * s + 18}px)`

      if (!revealed && t >= REVEAL_AT) {
        revealed = true
        heading?.classList.add('is-revealed')
      }
      if (t < 1) raf = requestAnimationFrame(draw)
      else setPlaying(false)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [playing, targetRef])

  if (!playing) return null
  return createPortal(
    <div className="logo-transition" aria-hidden="true">
      <div className="logo-transition__veil" ref={set('veil')} />
      <svg className="logo-transition__marks" ref={set('svg')}>
        <rect ref={set('sq0')} className="logo-transition__sq logo-transition__sq--a" />
        <rect ref={set('sq1')} className="logo-transition__sq logo-transition__sq--b" />
      </svg>
      <p className="logo-transition__name" ref={set('name')}>
        Build Together
      </p>
    </div>,
    document.body,
  )
}
