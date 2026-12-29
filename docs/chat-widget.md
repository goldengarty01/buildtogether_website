# Website chat widget

The floating chat bubble for the AI assistant. It is one plain JavaScript file with no
libraries, so it works on any site: the Vercel site, and the Hostinger site at
buildtogether.co.in.

- Widget: [public/chat-widget/chat-widget.js](../public/chat-widget/chat-widget.js)
- Test page: [public/chat-widget/test.html](../public/chat-widget/test.html), served at
  `/chat-widget/test.html` (locally `http://localhost:5173/chat-widget/test.html`)

The widget is **not** loaded on the main React site yet. It appears only on the test page.

## Embedding it

```html
<script
  src="https://buildtogether-website-ten.vercel.app/chat-widget/chat-widget.js"
  data-endpoint="https://buildtogether.frappe.cloud/api/method/<the chatbot method>"
  defer
></script>
```

Without `data-endpoint` the widget runs in **demo mode**: it shows a "Demo" badge and gives
canned replies, so the design can be checked before the backend exists.

## Settings (all optional `data-*` attributes)

| Attribute | Default | What it does |
|---|---|---|
| `data-endpoint` | none (demo mode) | URL that chat messages are POSTed to |
| `data-title` | Build Together Assistant | Header title |
| `data-subtitle` | ERPNext, MIS & practical AI | Line under the title |
| `data-greeting` | short welcome text | First message shown in the chat |
| `data-starters` | 3 questions | Starter prompts, separated by `\|` (max 3 shown) |
| `data-whatsapp` | `https://wa.me/919830675002` | WhatsApp button link |
| `data-audit-url` | the site's `/contact` page | "Book a 15-min audit" button link |
| `data-privacy` | short notice | Small note under the input; empty to hide |
| `data-theme` | `auto` | `light`, `dark` or `auto` (follows the page's `data-scheme`, then the device) |
| `data-position` | `right` | `right` or `left` |
| `data-offset` | `0` | Extra pixels above the bottom edge, e.g. to sit above another floating button |

The page can also control it from JavaScript: `BuildTogetherChat.open()`, `.close()`,
`.toggle()`, `.reset()`.

## What the widget sends (draft, to be agreed with the backend)

`POST` to `data-endpoint` with `Content-Type: application/json`:

```json
{
  "message": "Can you build live MIS dashboards for us?",
  "history": [
    { "role": "user", "content": "Hi" },
    { "role": "assistant", "content": "Hello! How can I help?" }
  ],
  "session_id": "random id, same for one browser tab",
  "page_url": "https://buildtogether.co.in/services"
}
```

- `history` holds up to the 20 previous messages, oldest first, without the new `message`.
  The roles `user` and `assistant` match what the Claude Messages API expects.
- The chat is kept in the browser tab's `sessionStorage`, so it survives page changes and
  reloads and is cleared when the tab is closed.

**Reply the widget accepts.** It reads any of these shapes, so a normal Frappe whitelisted
method works:

- `{"message": {"reply": "..."}}`, which is what Frappe returns when the method returns `{"reply": "..."}`
- `{"message": "..."}`, when the method returns a plain string
- `{"reply": "..."}`

**Errors.**
- HTTP **429** shows a "too many messages, try later or use WhatsApp" note. The rate limit
  should return this status.
- Any other error, or no reply within 30 seconds, shows a general "try again, or use
  WhatsApp / book an audit" note.

**Formatting in replies.** The widget shows plain text with paragraphs, `- ` bullet lists,
`1. ` numbered steps, `**bold**` and `https://` links. It never inserts reply text as HTML,
so a reply can't add markup or scripts to the page.

## Notes for the backend

- **CORS:** the browser calls Frappe directly from the website's domain, so `allow_cors` must
  include every site that embeds the widget (Vercel, buildtogether.co.in and, for testing,
  `http://localhost:5173`).
- The endpoint is called without a login (guest) and without cookies.
