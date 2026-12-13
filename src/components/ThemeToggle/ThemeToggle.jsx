import { useState } from 'react'

// Corner switch between the light theme (the default) and the dark one (theme.css).
// The choice is kept in this browser only; index.html applies it before the page paints.
// renamed from 'bt-scheme' when light became the default, so earlier "dark" choices are dropped once
const KEY = 'bt-theme'

function current() {
  return document.documentElement.dataset.scheme === 'dark' ? 'dark' : 'light'
}

function SunIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />
    </svg>
  )
}

export default function ThemeToggle() {
  const [scheme, setScheme] = useState(current)
  const next = scheme === 'light' ? 'dark' : 'light'

  const toggle = () => {
    const root = document.documentElement
    root.classList.add('theme-switching')
    root.dataset.scheme = next
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // private mode or storage blocked: the switch still works for this visit
    }
    setScheme(next)
    setTimeout(() => root.classList.remove('theme-switching'), 400)
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      {scheme === 'light' ? <MoonIcon /> : <SunIcon />}
    </button>
  )
}
