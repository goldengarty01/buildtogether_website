# Contact form → ERPNext Lead

Implements "Build Together CRM Flow Guide" (Aman Kumar, 29 Nov 2026), section 6, for this
Vite + Vercel site. The website's job ends when the Lead is saved; follow-up, Opportunity,
Quotation and Sales Order are done by the sales team in ERPNext (guide section 5).

```
/contact form ──► POST /api/enquiry (Vercel, holds the key) ──► buildtogether.website.public.submit_enquiry ──► Lead
```

| Piece | Where |
|---|---|
| Form | [`src/components/Contact/Contact.jsx`](../src/components/Contact/Contact.jsx) (`/contact`) |
| Route (guide 6.5) | [`server/enquiry.js`](../server/enquiry.js), Vercel entry [`api/enquiry.js`](../api/enquiry.js) |
| ERPNext method (guide 6.4) | buildtogether app, `buildtogether/website/public.py` (branch `feat/website-enquiry`) |

Same email again → note added to the existing Lead. Source **Website**, Request Type **Product Enquiry**, Lead Owner empty.

## Going live

1. **App**: merge `feat/website-enquiry` into `develop` of `Build-Together-LLC/buildtogether` and deploy.
2. **ERPNext** (System Manager, guide 4.2 and 6.3): Selling Settings → tick **Enable UTM**; create
   UTM Source **Website**; Role **Website Integration** with Desk Access unticked and no permissions;
   User (User Type **Website User**) with only that role; Settings → API Access → generate keys.
   Hand the secret over through a password manager.
3. **Vercel** env vars: `ERPNEXT_URL`, `ERPNEXT_API_KEY`, `ERPNEXT_API_SECRET` (server only), then redeploy.
   Turnstile (guide 6.7): `VITE_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`.
4. Test with one enquiry (guide 6.6).

## Tested locally (Frappe 16.62.0, ERPNext 16.61.0, local test site)

Guide Table 12, T1–T11: all results as in the guide (T1–T3 200; T4 400; T5–T6 502 after ERPNext 417;
T7–T10 403; T11 200 with status/lead_owner ignored).

## Still open (guide Table 16 and 6.7)

- Confirm ERPNext Lead, not Frappe CRM Lead (the ticket still names CRM Lead).
- Form fields: content brief has 3 (Name, Email, requirement); guide Table 10 has 6. Built with the guide's 6.
- Who owns website Leads and how they are told (Assignment Rule or Notification in ERPNext).
- Privacy line on the form ("say on the form what you do with it"): wording needed.
- Which test site to build against, and who deploys the app.
