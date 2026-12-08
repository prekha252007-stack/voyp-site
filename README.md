# Voices of Young Policy Makers India

News-style publishing platform for writers aged 30 and under.

**Start here: [SETUP.md](SETUP.md)** — step-by-step guide to put the site live.

## What's inside

- **Public site:** homepage (lead story, latest, section rows, opinion band), section pages, article pages with share buttons, writer profiles and directory, about/guidelines/privacy/membership pages, sitemap.
- **Submissions** (`/submit`): age ≤ 30 check, 300–2000 words, up to 2 images (resized in the browser, checked on the server), image credit and rights confirmation, declaration, spam honeypot, 3-per-day limit.
- **Writer status page** (`/status?id=…&t=…`): private link emailed to the writer; shows status and the conversation, and lets them reply.
- **Editor dashboard** (`/admin`, password): tabs by status, writer-replied flag, message writer (emailed), change status, edit piece and writer profile, publish/unpublish, lead story, delete, subscriber list + CSV.
- **Emails** via any SMTP (Gmail app password works).

## Tech

Next.js 15 (App Router) · Supabase (Postgres + Storage) · Nodemailer · hosted on Vercel.

Local development: copy `.env.example` to `.env.local`, fill it in, then `npm install` and `npm run dev`.
