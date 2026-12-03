import { useEffect, useState } from 'react'

// Pages this site renders itself; any other link is left to the browser.
const ROUTES = ['/', '/about', '/careers', '/contact', '/services', '/who-we-work-with', '/blogs']
// /careers/<job-slug> and /careers/<job-slug>/applied
const CAREER_JOB = /^\/careers\/([a-z0-9-]+)(\/applied)?\/?$/

// /services/<service-slug>
const SERVICE_PAGE = /^\/services\/([a-z0-9-]+)\/?$/
// /who-we-work-with/<audience-or-sector-slug>
const WHO_PAGE = /^\/who-we-work-with\/([a-z0-9-]+)\/?$/
// /blogs/<post-slug>
const BLOG_POST = /^\/blogs\/([a-z0-9-]+)\/?$/

export function isAppRoute(pathname) {
  return (
    ROUTES.includes(pathname) ||
    [CAREER_JOB, SERVICE_PAGE, WHO_PAGE, BLOG_POST].some((re) => re.test(pathname))
  )
}

/** The service slug of a /services/<slug> path, or null. */
export function matchServicePage(pathname) {
  return pathname.match(SERVICE_PAGE)?.[1] || null
}

/** The slug of a /who-we-work-with/<slug> path, or null. */
export function matchWhoPage(pathname) {
  return pathname.match(WHO_PAGE)?.[1] || null
}

/** The slug of a /blogs/<slug> path, or null. */
export function matchBlogPost(pathname) {
  return pathname.match(BLOG_POST)?.[1] || null
}

/** Splits a careers path into { slug, applied }; null when it isn't a job page. */
export function matchCareerJob(pathname) {
  const m = pathname.match(CAREER_JOB)
  return m ? { slug: m[1], applied: Boolean(m[2]) } : null
}

function scrollAfterNavigate(hash) {
  // wait for the new page to render before looking for the anchor
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const el = hash && document.getElementById(hash.slice(1))
      if (el) el.scrollIntoView()
      else window.scrollTo(0, 0)
    }),
  )
}

/** `state` is kept in history.state, e.g. to hand the success page what was just submitted. */
export function navigate(to, state = null) {
  const url = new URL(to, window.location.href)
  if (url.pathname === window.location.pathname && url.hash) {
    // same page, just jump to the section
    document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
    window.history.pushState(null, '', url)
    return
  }
  window.history.pushState(state, '', url)
  window.dispatchEvent(new Event('locationchange'))
  scrollAfterNavigate(url.hash)
}

/** Current pathname; also turns clicks on internal links into client-side navigation. */
export function usePath() {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const update = () => setPath(window.location.pathname)

    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest('a[href]')
      if (!a || a.target || a.hasAttribute('download')) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin || !isAppRoute(url.pathname)) return
      e.preventDefault()
      navigate(url.pathname + url.hash)
    }

    window.addEventListener('popstate', update)
    window.addEventListener('locationchange', update)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('popstate', update)
      window.removeEventListener('locationchange', update)
      document.removeEventListener('click', onClick)
    }
  }, [])

  return path
}
