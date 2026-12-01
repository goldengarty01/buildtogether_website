# Careers → ERPNext setup

How the website's careers pages read Job Openings from ERPNext
(`https://buildtogether.frappe.cloud`) and send applications back as **Job Applicants**,
and the one-time setup needed to switch it on.

## How it works

```
Visitor's browser ──► Website server route (Vercel)  ──► ERPNext REST API
  /careers pages        /api/public/careers/*             Job Opening (read)
                        holds the API key                 Job Applicant (create)
                                                          File (private resume)
                                                          Country, Job Applicant Source, Currency (read)
```

- The browser never talks to ERPNext and never sees a key.
- The website has no job data of its own. **Jobs list** = Job Openings with Status **Open**
  and **Publish on Website** ticked, shown with their own fields.
- The application form is the HRMS **Job Application** web form, field for field:
  Full Name\*, Email Address\*, Phone Number, Country of Residence, Source, Cover Letter,
  Resume Link, Resume Attachment, and Expected Salary Range per month (Currency, Lower Range,
  Upper Range). Dropdown options come from ERPNext. No custom fields are needed.
- **Apply** creates a Job Applicant linked to the opening. A resume (PDF or DOCX, up to 4 MB)
  is stored as a **private** file attached to it.
- One application per email per opening.
- Code: [`server/careers.js`](../server/careers.js). Form definition: [`src/careers/contract.js`](../src/careers/contract.js).

## 1. Create a limited integration user (needs a System Manager)

Never use the Administrator key or a personal login for the website.

1. **Role**: search **Role** → **New** → name `Website Careers`. Keep **Desk Access** ticked
   (without it the user becomes a Website User and the API refuses it). Save.
2. **Permissions**: search **Role Permissions Manager** and add `Website Careers` to:

   | Document Type | Tick |
   |---|---|
   | Job Opening | Read |
   | Job Applicant | Read, Write, Create |
   | Country | Read |
   | Job Applicant Source | Read |
   | Currency | Read |

3. **User**: search **User** → **New**.
   - Email: a company address, e.g. `website-careers@buildtogether.co.in`. First name: `Website Careers`.
   - Untick **Send Welcome Email**. Save.
   - In **Roles**, untick everything and tick only `Website Careers`. Save.
4. **API keys**: on that user, open **Settings → API Access → Generate Keys**.
   Copy the **API Key** and **API Secret**. The secret is shown only once.

Applications appear under **Job Applicant** (Recruitment workspace). If HR wants an alert,
they can add a **Notification** on Job Applicant → Send Alert On **New** in ERPNext; it is
optional and not required by the website.

## 2. Publish openings

For each Job Opening that should be on the website: Status **Open**, **Publish on Website**
ticked. Pay shows only when **Publish Salary Range** is ticked. Closed or unpublished openings
disappear from the website within a minute, and their applications are refused.

## 3. Vercel environment variables

Vercel → project → **Settings → Environment Variables** (Production and Preview):

| Name | Value |
|---|---|
| `FRAPPE_URL` | `https://buildtogether.frappe.cloud` |
| `FRAPPE_API_KEY` | key from step 1 |
| `FRAPPE_API_SECRET` | secret from step 1 |

Then **redeploy**. Never give an ERPNext key a `VITE_` name: those are sent to the browser.

Optional spam protection: create a Cloudflare **Turnstile** widget for the site's domain and
set `VITE_TURNSTILE_SITE_KEY` (public) and `TURNSTILE_SECRET_KEY` (server). With the secret
set, applications without a passed check are rejected.

## 4. Test

1. Open `/careers` on the deployed site: the published openings are listed.
2. Apply to one with your own email.
3. In ERPNext, open **Job Applicant**: the application is there, linked to the opening.
4. Delete the test applicant.

## Local development

Copy `.env.example` to `.env.local` (git-ignored), fill it in, then `npm run dev`.

To test against a Frappe bench on your own machine (WSL), keep `bench start` running and use
`FRAPPE_URL=http://localhost:<webserver_port>` (see `sites/common_site_config.json`), with an
integration user created on the local site as in step 1.

## Troubleshooting

| Website shows | Cause | Fix |
|---|---|---|
| "Applications are temporarily unavailable" | Env vars missing | Step 3, then redeploy |
| "Something went wrong on our side" | Check Vercel → Logs for `[careers]` | `403 PermissionError`: a permission from step 1 is missing. `401`: wrong key/secret |
| "Showing 0 results" | No opening is Open + Publish on Website | Step 2 |
| "This PDF could not be read" | Frappe v16 opens PDFs on upload and the file is damaged | Applicant re-exports the PDF or sends DOCX |
