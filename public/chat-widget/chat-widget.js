/*!
 * Build Together chat widget
 *
 * One self-contained file (no libraries) so it can be dropped onto any site,
 * including the Hostinger site, with a single script tag:
 *
 *   <script src="https://buildtogether-website-ten.vercel.app/chat-widget/chat-widget.js"
 *           data-endpoint="https://buildtogether.frappe.cloud/api/method/..."
 *           defer></script>
 *
 * Every setting is an optional data-* attribute on that tag (see CONFIG below).
 * With no data-endpoint the widget runs in demo mode with canned replies, so the
 * look and feel can be tested before the Frappe backend exists.
 *
 * All styles live inside a Shadow DOM, so the host page's CSS can't break the
 * widget and the widget's CSS can't leak onto the host page.
 */
;(function () {
  'use strict'

  if (window.BuildTogetherChat) return // loaded twice: keep the first copy

  var script = document.currentScript
  var data = (script && script.dataset) || {}

  function list(value, fallback) {
    if (!value) return fallback
    return value
      .split('|')
      .map(function (s) { return s.trim() })
      .filter(Boolean)
  }

  var CONFIG = {
    // where messages are sent; empty = demo mode
    endpoint: data.endpoint || '',
    title: data.title || 'Build Together Assistant',
    subtitle: data.subtitle || 'ERPNext, MIS & practical AI',
    // text on the floating button
    label: data.label || 'Chat with us',
    // small bubble that pops up next to the button; data-teaser="" turns it off
    teaser:
      data.teaser !== undefined
        ? data.teaser
        : "Hi there! 👋 Got a question about ERPNext, MIS dashboards or AI? Chat with me.",
    teaserDelay: Math.max(0, parseInt(data.teaserDelay, 10) || 4000),
    greeting:
      data.greeting ||
      "Hi! I'm the Build Together assistant. Ask me about ERPNext implementation, live MIS dashboards or practical AI for your business.",
    starters: list(data.starters, [
      'What does an ERPNext implementation involve?',
      'Can you build live MIS dashboards for us?',
      'How does the 15-min audit work?',
    ]),
    whatsappUrl: data.whatsapp || 'https://wa.me/919830675002',
    whatsappLabel: data.whatsappLabel || 'WhatsApp us',
    auditUrl: data.auditUrl || 'https://buildtogether-website-ten.vercel.app/contact',
    auditLabel: data.auditLabel || 'Book a 15-min audit',
    privacy:
      data.privacy ||
      'Details you share in this chat may be saved so our team can follow up.',
    // light | dark | auto (auto follows the host page's data-scheme, then the OS)
    theme: data.theme || 'auto',
    position: data.position === 'left' ? 'left' : 'right',
    // extra px above the bottom edge, e.g. to sit above another floating button
    offset: Math.max(0, parseInt(data.offset, 10) || 0),
    // how many earlier messages travel with each request
    historyLimit: 20,
    maxLength: 1000,
    timeoutMs: 30000,
  }

  var DEMO = !CONFIG.endpoint
  var STORE_KEY = 'bt-chat-v1'

  /* ---------------- state (kept for the browser tab's lifetime) ---------- */

  var state = load() || { sessionId: newId(), messages: [], open: false, teaserSeen: false }
  var busy = false

  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID()
    return 'bt-' + Date.now().toString(36) + Math.random().toString(36).slice(2)
  }

  function load() {
    try {
      var raw = sessionStorage.getItem(STORE_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  }

  function save() {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(state))
    } catch { /* private mode: chat still works, just isn't kept */ }
  }

  /* ---------------- icons ---------------- */

  // the Build Together mark: two overlapping orange squares
  var LOGO =
    '<svg viewBox="0 0 26 26" aria-hidden="true"><rect x="0" y="0" width="15" height="15" rx="2" fill="#ee8a3c"/><rect x="11" y="11" width="15" height="15" rx="2" fill="#f4a261"/></svg>'

  // the same mark as a little character: blinking eyes, stick arms and legs,
  // and a right arm that waves (animated in CSS)
  var MASCOT =
    '<svg viewBox="0 0 100 110" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<g class="m-limbs" stroke="currentColor" stroke-width="3">' +
    '<path d="M52 79L49 92L47 101M47 101L40 102"/>' +
    '<path d="M66 79L68 91L71 101M71 101L78 101.5"/>' +
    '<path d="M15 40Q6 45 5 56Q4.5 60 7 62"/>' +
    '</g>' +
    '<rect x="13" y="13" width="45" height="45" rx="7" fill="#ee8a3c"/>' +
    '<rect x="35" y="35" width="45" height="45" rx="7" fill="#f4a261"/>' +
    '<g class="m-eyes">' +
    '<circle cx="50" cy="53" r="6" fill="#fff"/><circle cx="66" cy="53" r="6" fill="#fff"/>' +
    '<circle cx="51.5" cy="54" r="3" fill="#0c2e2f"/><circle cx="67.5" cy="54" r="3" fill="#0c2e2f"/>' +
    '<circle cx="52.6" cy="52.8" r="1" fill="#fff"/><circle cx="68.6" cy="52.8" r="1" fill="#fff"/>' +
    '</g>' +
    '<path d="M52 65Q58 71 64 65" stroke="#0c2e2f" stroke-width="2.6"/>' +
    '<circle cx="44" cy="63" r="2.6" fill="#ee8a3c" opacity=".6"/><circle cx="72" cy="63" r="2.6" fill="#ee8a3c" opacity=".6"/>' +
    '<g class="m-arm" stroke="currentColor" stroke-width="3">' +
    '<path d="M80 52Q89 46 91 34"/><path d="M91 34L89 29M91 34L94 30M91 34L95.5 34"/>' +
    '</g>' +
    '</svg>'

  var ICON = {
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="currentColor"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z" fill="currentColor"/></svg>',
    restart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  }

  /* ---------------- styles ---------------- */

  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box}',
    '.bt{--ink:#0c2e2f;--accent:#c2410c;--accent-dark:#9a3412;--on-accent:#ffffff;--glow:rgba(194,65,12,.4);--bg:#ffffff;--fg:#0c2e2f;--muted:#5a6f6e;--soft:#f1f6f5;--border:rgba(12,46,47,.12);--bot:#eef4f3;--head:#0c2e2f;--head-fg:#ffffff;--shadow:0 18px 50px rgba(12,46,47,.22);',
    'font-family:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-size:15px;line-height:1.5;color:var(--fg);-webkit-font-smoothing:antialiased}',
    '.bt[data-theme=dark]{--ink:#e8ecf2;--accent:#ff8a3d;--accent-dark:#ffa05c;--on-accent:#0e1726;--glow:rgba(255,138,61,.45);--bg:#121c2d;--fg:#f4f6f9;--muted:#9aa6b8;--soft:#1a2639;--border:rgba(183,193,209,.16);--bot:#1c2a40;--head:#0a111d;--head-fg:#f4f6f9;--shadow:0 18px 50px rgba(0,0,0,.5)}',
    'button,textarea,a{font:inherit;color:inherit}',
    'svg{width:20px;height:20px;display:block;flex:none}',

    /* launcher */
    '.launcher{position:fixed;bottom:calc(16px + var(--offset));z-index:2147483000;display:flex;align-items:flex-end;gap:2px;padding:0;border:0;background:transparent;cursor:pointer;color:var(--ink);-webkit-tap-highlight-color:transparent}',
    '.right .launcher{flex-direction:row}.left .launcher{flex-direction:row-reverse}',
    '.launcher .mascot{width:100px;height:110px;display:block;filter:drop-shadow(0 8px 12px rgba(12,46,47,.18));animation:bt-bob 3.2s ease-in-out infinite;transition:transform .2s ease}',
    '.launcher .mascot svg{width:100%;height:100%}',
    '.launcher:hover .mascot{transform:translateY(-3px) scale(1.04)}',
    '.m-arm{transform-box:view-box;transform-origin:80px 52px;animation:bt-wave 1.6s ease-in-out .6s 3}',
    '.launcher:hover .m-arm{animation:bt-wave 1.6s ease-in-out infinite}',
    '.m-eyes{transform-box:fill-box;transform-origin:center;animation:bt-blink 4.5s infinite}',
    '@keyframes bt-bob{0%,100%{translate:0 0}50%{translate:0 -4px}}',
    '@keyframes bt-wave{0%,100%{transform:rotate(0)}15%{transform:rotate(-22deg)}30%{transform:rotate(12deg)}45%{transform:rotate(-18deg)}60%{transform:rotate(8deg)}75%{transform:rotate(0)}}',
    '@keyframes bt-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}',
    '.launcher .tag{margin-bottom:58px;display:inline-flex;align-items:center;gap:7px;padding:8px 13px;border-radius:999px;background:var(--bg);color:var(--fg);border:1px solid var(--border);box-shadow:0 6px 18px rgba(12,46,47,.14);font-weight:700;font-size:14px;white-space:nowrap;transition:transform .2s ease}',
    '.launcher:hover .tag{transform:translateY(-2px)}',
    '.launcher .tag i{width:8px;height:8px;border-radius:50%;background:#3ddc84;box-shadow:0 0 0 3px rgba(61,220,132,.2)}',
    '.launcher .i-close{display:none}',
    '.bt.is-open .launcher{bottom:calc(24px + var(--offset));width:56px;height:56px;border-radius:50%;align-items:center;justify-content:center;background:var(--accent);color:var(--on-accent);box-shadow:0 10px 28px var(--glow)}',
    '.bt.is-open .launcher .mascot,.bt.is-open .launcher .tag{display:none}',
    '.bt.is-open .launcher .i-close{display:block}',
    '.bt.is-open .launcher svg{width:24px;height:24px}',
    '.teaser-on .launcher .tag{opacity:0;pointer-events:none}',
    '.right .launcher{right:24px}.left .launcher{left:24px}',

    /* pop-up greeting next to the button */
    '.teaser{position:fixed;bottom:calc(128px + var(--offset));z-index:2147483000;width:270px;max-width:calc(100vw - 32px);display:flex;gap:10px;align-items:flex-start;padding:14px 34px 14px 14px;background:var(--bg);color:var(--fg);border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow);cursor:pointer;font-size:14px;line-height:1.45;text-align:left;opacity:0;transform:translateY(10px) scale(.92);visibility:hidden;pointer-events:none;transition:opacity .25s ease,transform .3s cubic-bezier(.34,1.56,.64,1),visibility 0s linear .3s}',
    '.right .teaser{right:20px;border-bottom-right-radius:4px;transform-origin:bottom right}.left .teaser{left:20px;border-bottom-left-radius:4px;transform-origin:bottom left}',
    '.teaser.show{opacity:1;transform:none;visibility:visible;pointer-events:auto;transition:opacity .25s ease,transform .3s cubic-bezier(.34,1.56,.64,1)}',
    '.bt.is-open .teaser{display:none}',
    '.teaser .mark{width:34px;height:34px;border-radius:50%;background:#fff;border:1px solid var(--border);display:grid;place-items:center;flex:none}',
    '.teaser .mark svg{width:18px;height:18px}',
    '.teaser b{display:block;font-size:13px;margin-bottom:2px}',
    '.teaser-x{position:absolute;top:6px;right:6px;width:26px;height:26px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer;display:grid;place-items:center}',
    '.teaser-x:hover{background:var(--soft);color:var(--fg)}',
    '.teaser-x svg{width:14px;height:14px}',

    /* panel */
    '.panel{position:fixed;bottom:calc(96px + var(--offset));z-index:2147483000;width:380px;max-width:calc(100vw - 32px);height:min(620px,calc(100vh - 128px - var(--offset)));display:flex;flex-direction:column;background:var(--bg);border:1px solid var(--border);border-radius:18px;box-shadow:var(--shadow);overflow:hidden;opacity:0;transform:translateY(12px) scale(.98);pointer-events:none;visibility:hidden;transition:opacity .2s ease,transform .2s ease,visibility 0s linear .2s}',
    '.right .panel{right:24px;transform-origin:bottom right}.left .panel{left:24px;transform-origin:bottom left}',
    '.bt.is-open .panel{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .2s ease,transform .2s ease}',

    '.head{display:flex;align-items:center;gap:12px;padding:14px 14px 14px 16px;background:var(--head);color:var(--head-fg)}',
    '.avatar{width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;flex:none;box-shadow:0 0 0 2px rgba(255,255,255,.18)}',
    '.avatar svg{width:22px;height:22px}',
    '.head-text{flex:1;min-width:0}',
    '.title{font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.sub{font-size:12.5px;opacity:.75;display:flex;align-items:center;gap:6px;min-width:0}',
    '.sub-text{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
    '.dot,.demo{flex:none}',
    '.dot{width:7px;height:7px;border-radius:50%;background:#3ddc84}',
    '.demo{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;background:rgba(255,255,255,.16);padding:1px 6px;border-radius:999px}',
    '.icon-btn{width:34px;height:34px;border-radius:10px;border:0;background:transparent;color:inherit;cursor:pointer;display:grid;place-items:center;opacity:.8}',
    '.icon-btn:hover{opacity:1;background:rgba(255,255,255,.12)}',
    '.icon-btn svg{width:18px;height:18px}',

    '.log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}',
    '.msg{max-width:86%;padding:10px 13px;border-radius:14px;word-wrap:break-word;overflow-wrap:anywhere}',
    '.msg p{margin:0}.msg p+p,.msg p+ul,.msg p+ol,.msg ul+p,.msg ol+p{margin-top:6px}',
    '.msg ul,.msg ol{margin:0;padding-left:20px}.msg li+li{margin-top:2px}',
    '.msg a{color:inherit;text-decoration:underline;text-underline-offset:2px}',
    '.bot{align-self:flex-start;background:var(--bot);border-bottom-left-radius:4px}',
    '.user{align-self:flex-end;background:var(--accent);color:var(--on-accent);border-bottom-right-radius:4px;white-space:pre-wrap}',
    '.error{align-self:flex-start;background:transparent;border:1px solid var(--border);color:var(--muted);font-size:14px}',

    '.typing{display:inline-flex;gap:4px;align-items:center;padding:14px 14px}',
    '.typing span{width:7px;height:7px;border-radius:50%;background:var(--muted);animation:bt-bounce 1.2s infinite ease-in-out}',
    '.typing span:nth-child(2){animation-delay:.15s}.typing span:nth-child(3){animation-delay:.3s}',
    '@keyframes bt-bounce{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-5px);opacity:1}}',

    '[hidden]{display:none!important}',
    '.starters{display:flex;flex-direction:column;align-items:flex-end;gap:8px;padding:0 16px 12px}',
    '.chip{border:1px solid var(--accent);background:transparent;color:var(--fg);border-radius:999px;padding:7px 13px;font-size:13.5px;cursor:pointer;text-align:left;transition:background-color .15s ease}',
    '.chip:hover{background:var(--soft)}',

    '.actions{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--border);background:var(--soft)}',
    '.action{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 10px;border-radius:10px;font-size:13px;font-weight:600;text-decoration:none;white-space:nowrap;border:1px solid var(--border);background:var(--bg);transition:transform .15s ease}',
    '.action:hover{transform:translateY(-1px)}',
    '.action svg{width:17px;height:17px}',
    '.action.wa svg{color:#25d366}',
    '.action.audit{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}',

    '.form{display:flex;align-items:flex-end;gap:8px;padding:10px 12px 6px;border-top:1px solid var(--border)}',
    'textarea{flex:1;resize:none;border:1px solid var(--border);border-radius:12px;padding:10px 12px;background:var(--bg);color:var(--fg);max-height:120px;min-height:42px;line-height:1.4;outline:none}',
    'textarea:focus{border-color:var(--accent)}',
    'textarea::placeholder{color:var(--muted)}',
    '.send{width:42px;height:42px;border-radius:12px;border:0;background:var(--accent);color:var(--on-accent);cursor:pointer;display:grid;place-items:center;flex:none}',
    '.send:disabled{opacity:.45;cursor:default}',
    '.privacy{padding:0 14px 10px;font-size:11.5px;color:var(--muted);text-align:center}',

    '@media (max-width:480px){',
    '.panel{left:0!important;right:0!important;bottom:0;width:100%;max-width:100%;height:100%;height:100dvh;border-radius:0;border:0}',
    '.bt.is-open .launcher{display:none}',
    '.right .launcher{right:10px}.left .launcher{left:10px}',
    '.launcher{bottom:calc(10px + var(--offset))}',
    '.launcher .mascot{width:80px;height:88px}',
    '.launcher .tag{display:none}',
    '.right .teaser{right:14px}.left .teaser{left:14px}',
    '.teaser{bottom:calc(102px + var(--offset))}',
    '}',
    '@media (prefers-reduced-motion:reduce){.panel,.teaser,.launcher,.launcher *,.action,.typing span{transition:none!important;animation:none!important}}',
  ].join('')

  /* ---------------- DOM ---------------- */

  var host = document.createElement('div')
  host.id = 'bt-chat-widget'
  var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host

  var style = document.createElement('style')
  style.textContent = CSS
  root.appendChild(style)

  var wrap = el('div', 'bt ' + CONFIG.position)
  wrap.style.setProperty('--offset', CONFIG.offset + 'px')
  root.appendChild(wrap)

  var launcher = el('button', 'launcher')
  launcher.type = 'button'
  launcher.setAttribute('aria-label', 'Open chat')
  launcher.setAttribute('aria-expanded', 'false')
  var tag = el('span', 'tag')
  tag.appendChild(el('i', ''))
  tag.appendChild(document.createTextNode(CONFIG.label))
  var mascot = el('span', 'mascot')
  mascot.innerHTML = MASCOT
  var closeIcon = el('span', 'i-close')
  closeIcon.innerHTML = ICON.close
  launcher.appendChild(tag)
  launcher.appendChild(mascot)
  launcher.appendChild(closeIcon)

  var teaser = null
  if (CONFIG.teaser) {
    teaser = el('div', 'teaser')
    teaser.setAttribute('role', 'button')
    teaser.tabIndex = 0
    teaser.setAttribute('aria-label', CONFIG.teaser + ' Open chat')
    var tMark = el('span', 'mark')
    tMark.innerHTML = LOGO
    var tText = el('span', '')
    tText.appendChild(el('b', '', 'Build Together'))
    tText.appendChild(document.createTextNode(CONFIG.teaser))
    var tClose = el('button', 'teaser-x')
    tClose.type = 'button'
    tClose.setAttribute('aria-label', 'Dismiss')
    tClose.innerHTML = ICON.close
    teaser.appendChild(tMark)
    teaser.appendChild(tText)
    teaser.appendChild(tClose)
  }

  var panel = el('div', 'panel')
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('aria-label', CONFIG.title)

  // header
  var head = el('div', 'head')
  var avatar = el('div', 'avatar')
  avatar.innerHTML = LOGO
  avatar.setAttribute('aria-hidden', 'true')
  var headText = el('div', 'head-text')
  headText.appendChild(el('div', 'title', CONFIG.title))
  var sub = el('div', 'sub')
  sub.appendChild(el('span', 'dot'))
  sub.appendChild(el('span', 'sub-text', CONFIG.subtitle))
  if (DEMO) sub.appendChild(el('span', 'demo', 'Demo'))
  headText.appendChild(sub)
  var restartBtn = iconButton(ICON.restart, 'Start a new chat')
  var closeBtn = iconButton(ICON.close, 'Close chat')
  head.appendChild(avatar)
  head.appendChild(headText)
  head.appendChild(restartBtn)
  head.appendChild(closeBtn)

  // messages
  var log = el('div', 'log')
  log.setAttribute('role', 'log')
  log.setAttribute('aria-live', 'polite')

  var starters = el('div', 'starters')

  // pinned actions
  var actions = el('div', 'actions')
  actions.appendChild(actionLink('wa', CONFIG.whatsappUrl, ICON.whatsapp, CONFIG.whatsappLabel))
  actions.appendChild(actionLink('audit', CONFIG.auditUrl, ICON.calendar, CONFIG.auditLabel))

  // input
  var form = el('form', 'form')
  var input = document.createElement('textarea')
  input.rows = 1
  input.maxLength = CONFIG.maxLength
  input.placeholder = 'Type your question…'
  input.setAttribute('aria-label', 'Your message')
  var sendBtn = el('button', 'send')
  sendBtn.type = 'submit'
  sendBtn.setAttribute('aria-label', 'Send')
  sendBtn.innerHTML = ICON.send
  form.appendChild(input)
  form.appendChild(sendBtn)

  panel.appendChild(head)
  panel.appendChild(log)
  panel.appendChild(starters)
  panel.appendChild(actions)
  panel.appendChild(form)
  if (CONFIG.privacy) panel.appendChild(el('div', 'privacy', CONFIG.privacy))

  wrap.appendChild(panel)
  if (teaser) wrap.appendChild(teaser)
  wrap.appendChild(launcher)

  function el(tag, cls, text) {
    var n = document.createElement(tag)
    if (cls) n.className = cls
    if (text != null) n.textContent = text
    return n
  }

  function iconButton(svg, label) {
    var b = el('button', 'icon-btn')
    b.type = 'button'
    b.setAttribute('aria-label', label)
    b.title = label
    b.innerHTML = svg
    return b
  }

  function actionLink(kind, href, svg, label) {
    var a = el('a', 'action ' + kind)
    a.href = href
    if (a.origin !== location.origin) {
      a.target = '_blank'
      a.rel = 'noopener'
    }
    a.innerHTML = svg
    a.appendChild(el('span', '', label))
    return a
  }

  /* ---------------- theme ---------------- */

  function applyTheme() {
    var t = CONFIG.theme
    if (t !== 'light' && t !== 'dark') {
      var scheme = document.documentElement.getAttribute('data-scheme')
      if (scheme === 'light' || scheme === 'dark') t = scheme
      else t = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    wrap.setAttribute('data-theme', t)
  }
  applyTheme()
  if (CONFIG.theme === 'auto') {
    // the Build Together site switches theme by changing <html data-scheme>
    new MutationObserver(applyTheme).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-scheme'],
    })
    if (window.matchMedia) {
      var mq = matchMedia('(prefers-color-scheme: dark)')
      if (mq.addEventListener) mq.addEventListener('change', applyTheme)
    }
  }

  /* ---------------- message rendering ---------------- */

  // Bot text is shown with a tiny, safe formatter: paragraphs, "- " bullets,
  // "1. " numbered steps, **bold** and http(s) links. Nothing is ever inserted
  // as HTML, so a reply can't inject markup into the page.
  function renderRich(text) {
    var frag = document.createDocumentFragment()
    var lines = String(text).replace(/\r/g, '').split('\n')
    var listEl = null
    var listType = ''
    var para = []

    function flushPara() {
      if (!para.length) return
      var p = document.createElement('p')
      para.forEach(function (line, i) {
        if (i) p.appendChild(document.createElement('br'))
        appendInline(p, line)
      })
      frag.appendChild(p)
      para = []
    }

    lines.forEach(function (raw) {
      var line = raw.trim()
      var bullet = /^[-*•]\s+(.*)$/.exec(line)
      var numbered = /^\d+[.)]\s+(.*)$/.exec(line)
      if (bullet || numbered) {
        flushPara()
        var type = bullet ? 'ul' : 'ol'
        if (!listEl || listType !== type) {
          listEl = document.createElement(type)
          listType = type
          frag.appendChild(listEl)
        }
        var li = document.createElement('li')
        appendInline(li, (bullet || numbered)[1])
        listEl.appendChild(li)
      } else if (!line) {
        flushPara()
        listEl = null
      } else {
        listEl = null
        para.push(line)
      }
    })
    flushPara()
    return frag
  }

  function appendInline(parent, text) {
    var re = /(\*\*[^*]+\*\*)|(https?:\/\/[^\s)]+)/g
    var last = 0
    var m
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)))
      if (m[1]) {
        parent.appendChild(el('strong', '', m[1].slice(2, -2)))
      } else {
        var url = m[2].replace(/[.,;:!?]+$/, '')
        var a = el('a', '', url)
        a.href = url
        a.target = '_blank'
        a.rel = 'noopener nofollow'
        parent.appendChild(a)
        re.lastIndex = m.index + url.length
      }
      last = re.lastIndex
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)))
  }

  function bubble(role, text) {
    var b = el('div', 'msg ' + role)
    if (role === 'user') b.textContent = text
    else b.appendChild(renderRich(text))
    log.appendChild(b)
    return b
  }

  function renderAll() {
    log.textContent = ''
    bubble('bot', CONFIG.greeting)
    state.messages.forEach(function (m) {
      bubble(m.role === 'user' ? 'user' : 'bot', m.content)
    })
    renderStarters()
    scrollDown()
  }

  function renderStarters() {
    starters.textContent = ''
    var hasUserMsg = state.messages.some(function (m) { return m.role === 'user' })
    if (hasUserMsg) {
      starters.hidden = true
      return
    }
    starters.hidden = false
    CONFIG.starters.slice(0, 3).forEach(function (q) {
      var c = el('button', 'chip', q)
      c.type = 'button'
      c.addEventListener('click', function () { send(q) })
      starters.appendChild(c)
    })
  }

  function scrollDown() {
    log.scrollTop = log.scrollHeight
  }

  var typingEl = null
  function showTyping(on) {
    if (on && !typingEl) {
      typingEl = el('div', 'msg bot typing')
      typingEl.setAttribute('aria-label', 'Assistant is typing')
      typingEl.innerHTML = '<span></span><span></span><span></span>'
      log.appendChild(typingEl)
      scrollDown()
    } else if (!on && typingEl) {
      typingEl.remove()
      typingEl = null
    }
  }

  /* ---------------- talking to the backend ---------------- */

  function ask(message, history) {
    if (DEMO) return demoReply(message)

    var ctrl = window.AbortController ? new AbortController() : null
    var timer = setTimeout(function () { if (ctrl) ctrl.abort() }, CONFIG.timeoutMs)

    return fetch(CONFIG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        message: message,
        history: history,
        session_id: state.sessionId,
        page_url: location.href,
      }),
      signal: ctrl ? ctrl.signal : undefined,
    })
      .then(function (res) {
        clearTimeout(timer)
        return res
          .json()
          .catch(function () { return null })
          .then(function (body) {
            if (!res.ok) {
              var err = new Error('HTTP ' + res.status)
              err.status = res.status
              throw err
            }
            var reply = pickReply(body)
            if (!reply) throw new Error('Empty reply')
            return reply
          })
      })
      .catch(function (e) {
        clearTimeout(timer)
        throw e
      })
  }

  // Frappe wraps whitelisted method results as {"message": ...}. Accept the
  // shapes the backend is likely to use until the exact format is agreed.
  function pickReply(body) {
    if (!body) return ''
    if (typeof body === 'string') return body
    var m = body.message !== undefined ? body.message : body
    if (typeof m === 'string') return m
    return (m && (m.reply || m.text || m.answer)) || ''
  }

  function errorText(e) {
    if (e && e.status === 429) {
      return "You've sent a lot of messages in a short time. Please try again a little later, or message us on WhatsApp and we'll reply directly."
    }
    return "Sorry, I couldn't reply just now. Please try again, or reach us on WhatsApp or by booking a 15-min audit below."
  }

  function send(text) {
    var message = String(text || '').trim().slice(0, CONFIG.maxLength)
    if (!message || busy) return

    var history = state.messages.slice(-CONFIG.historyLimit)
    state.messages.push({ role: 'user', content: message })
    save()
    bubble('user', message)
    starters.hidden = true
    input.value = ''
    autosize()
    setBusy(true)
    showTyping(true)

    ask(message, history)
      .then(function (reply) {
        showTyping(false)
        state.messages.push({ role: 'assistant', content: reply })
        save()
        bubble('bot', reply)
      })
      .catch(function (e) {
        showTyping(false)
        bubble('error', errorText(e))
      })
      .then(function () {
        setBusy(false)
        scrollDown()
        if (state.open) input.focus()
      })
  }

  function setBusy(on) {
    busy = on
    sendBtn.disabled = on || !input.value.trim()
  }

  /* ---------------- demo mode ---------------- */

  function demoReply(message) {
    var q = message.toLowerCase()
    var reply
    if (/erp|erpnext|implement|tally|sap/.test(q)) {
      reply =
        '**ERPNext implementation** usually runs in these steps:\n' +
        '1. A 15-min audit of how you work today\n' +
        '2. Mapping your sales, purchase, stock and accounts flows\n' +
        '3. Setup, data migration and testing\n' +
        '4. Training your team and going live\n\n' +
        'Would you like us to look at your setup? Share your name and company and we can follow up.'
    } else if (/mis|dashboard|report|data|visibility/.test(q)) {
      reply =
        'Yes, we build **live MIS dashboards** on top of ERPNext and your existing data, so promoters see sales, stock and cash positions without waiting for month-end reports.\n\n' +
        'What numbers do you track most today?'
    } else if (/audit|call|book|meet|price|cost/.test(q)) {
      reply =
        'The **15-min ERPNext & Data Audit** is a short call where we look at your current systems and point out the quickest wins. You can book one with the button below.'
    } else if (/ai|automation|gpt|claude/.test(q)) {
      reply =
        'We add **practical AI** where it saves real time, for example reading purchase orders into ERPNext, or answering stock questions in plain English.'
    } else {
      reply =
        "This is a demo reply. Once the backend is connected, I'll answer from Build Together's own information.\n\n" +
        'Meanwhile you can WhatsApp us or book a 15-min audit below.'
    }
    return new Promise(function (resolve) {
      setTimeout(function () { resolve(reply) }, 700 + Math.random() * 700)
    })
  }

  /* ---------------- open / close ---------------- */

  function setOpen(open) {
    if (open) hideTeaser()
    state.open = open
    save()
    wrap.classList.toggle('is-open', open)
    launcher.setAttribute('aria-expanded', String(open))
    launcher.setAttribute('aria-label', open ? 'Close chat' : 'Open chat')
    if (open) {
      scrollDown()
      setTimeout(function () { input.focus() }, 50)
    }
  }

  // the greeting pops up once per browser tab, a few seconds after the page
  // loads, and only if the visitor hasn't opened or chatted yet
  function maybeShowTeaser() {
    if (!teaser || state.teaserSeen || state.open || state.messages.length) return
    setTimeout(function () {
      if (state.open || state.teaserSeen) return
      teaser.classList.add('show')
      wrap.classList.add('teaser-on')
      state.teaserSeen = true
      save()
    }, CONFIG.teaserDelay)
  }

  function hideTeaser() {
    if (teaser) teaser.classList.remove('show')
    wrap.classList.remove('teaser-on')
    if (!state.teaserSeen) {
      state.teaserSeen = true
      save()
    }
  }

  function restart() {
    if (busy) return
    state = { sessionId: newId(), messages: [], open: true, teaserSeen: true }
    save()
    renderAll()
    input.focus()
  }

  function autosize() {
    input.style.height = 'auto'
    input.style.height = Math.min(input.scrollHeight, 120) + 'px'
    sendBtn.disabled = busy || !input.value.trim()
  }

  launcher.addEventListener('click', function () { setOpen(!state.open) })
  closeBtn.addEventListener('click', function () { setOpen(false); launcher.focus() })
  restartBtn.addEventListener('click', restart)
  if (teaser) {
    teaser.addEventListener('click', function (e) {
      if (tClose.contains(e.target)) return
      setOpen(true)
    })
    teaser.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        setOpen(true)
      }
    })
    tClose.addEventListener('click', function (e) {
      e.stopPropagation()
      hideTeaser()
    })
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault()
    send(input.value)
  })
  input.addEventListener('input', autosize)
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault()
      send(input.value)
    }
  })
  panel.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      setOpen(false)
      launcher.focus()
    }
  })

  /* ---------------- start ---------------- */

  function mount() {
    document.body.appendChild(host)
    renderAll()
    autosize()
    if (state.open) setOpen(true)
    else maybeShowTeaser()
  }

  if (document.body) mount()
  else document.addEventListener('DOMContentLoaded', mount)

  // small public API, e.g. a "Chat with us" button elsewhere on the page can
  // call BuildTogetherChat.open()
  window.BuildTogetherChat = {
    open: function () { setOpen(true) },
    close: function () { setOpen(false) },
    toggle: function () { setOpen(!state.open) },
    reset: restart,
    demo: DEMO,
  }
})()
