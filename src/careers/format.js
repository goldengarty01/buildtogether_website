function money(amount, currency) {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency: currency || 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

/** "₹40,000 – ₹60,000 / month", or null when ERPNext says not to publish it. */
export function formatPay(job) {
  if (!job.publish_salary_range) return null
  const { lower_range: lo, upper_range: hi, currency } = job
  if (!lo && !hi) return null
  const per = job.salary_per ? ` / ${job.salary_per.toLowerCase()}` : ''
  if (lo && hi && lo !== hi) return `${money(lo, currency)} – ${money(hi, currency)}${per}`
  return `${money(lo || hi, currency)}${per}`
}

/** Frappe Date ("2026-12-31") or Datetime ("2026-12-01 19:51:11") -> "1 Dec 2026". */
export function formatDate(iso) {
  if (!iso) return null
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00`)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

const ALLOWED_TAGS = new Set([
  'P', 'BR', 'UL', 'OL', 'LI', 'STRONG', 'B', 'EM', 'I', 'U', 'H2', 'H3', 'H4', 'A', 'BLOCKQUOTE', 'SPAN', 'DIV',
])

/**
 * The Job Opening description is HTML written in the ERPNext editor. Keep only simple
 * formatting tags, drop every attribute except safe link hrefs, and remove scripts,
 * styles and event handlers. The server should sanitise too; this is a second line.
 */
export function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html')
  const root = doc.body.firstElementChild

  const clean = (node) => {
    for (const child of [...node.children]) {
      if (!ALLOWED_TAGS.has(child.tagName)) {
        // unknown wrapper: keep its text content, drop the tag (scripts/styles go entirely)
        if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE'].includes(child.tagName)) child.remove()
        else {
          clean(child)
          child.replaceWith(...child.childNodes)
        }
        continue
      }
      const href = child.tagName === 'A' ? child.getAttribute('href') : null
      for (const attr of [...child.attributes]) child.removeAttribute(attr.name)
      if (href && /^(https?:|mailto:)/i.test(href.trim())) {
        child.setAttribute('href', href.trim())
        child.setAttribute('target', '_blank')
        child.setAttribute('rel', 'noopener noreferrer')
      }
      clean(child)
    }
  }

  clean(root)
  return root.innerHTML
}

/** Plain-text start of the description, for job cards (ERPNext has no short-description field). */
export function excerpt(html, max = 160) {
  const body = new DOMParser().parseFromString(html || '', 'text/html').body
  const blocks = [...body.querySelectorAll('p, li, h1, h2, h3, h4, h5, h6')]
  // end each heading / list item with a full stop so they don't run together
  const text = (blocks.length ? blocks.map((el) => el.textContent.trim()).filter(Boolean) : [body.textContent])
    .map((t) => (/[.!?:]$/.test(t) ? t : `${t}.`))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= max) return text
  return `${text.slice(0, text.lastIndexOf(' ', max)).replace(/[,.;:]$/, '')}…`
}

/** "820 KB" / "1.24 MB" */
export function fileSize(bytes) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(2)} MB`
}
