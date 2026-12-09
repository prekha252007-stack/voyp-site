# Voices of Young Policy Makers India — getting the site live

Total cost: only the domain (about ₹658/year for .in). Everything else is on free plans.
Time: about 45 minutes. Each step works from a phone browser; a laptop is easier for step 3.

You'll create 4 free accounts, all with **voicesofyoungpolicymakersindia@gmail.com**:
Supabase (database) · GitHub (stores the code) · Vercel (runs the site) · plus a Gmail app password (sends emails).

---

## 1. Database — Supabase (10 min)

1. Go to **supabase.com** → Start your project → sign in with GitHub or Google.
2. **New project** → name `voyp` → set a database password (save it somewhere) → Region: **South Asia (Mumbai)** → Create.
3. When it's ready: left menu → **SQL Editor** → **New query**.
4. Open `supabase/schema.sql` from this folder, copy everything, paste it in, press **Run**. You should see "Success".
5. Left menu → **Project Settings → API**. Keep this tab open; you need:
   - **Project URL** (looks like `https://abcd.supabase.co`)
   - **service_role** key (click "Reveal"). ⚠️ This key is secret. Never paste it anywhere except Vercel.

## 2. Email — Gmail app password (5 min)

1. Sign in to the Gmail account → **myaccount.google.com → Security**.
2. Turn on **2-Step Verification** if it's off.
3. Search for **App passwords** in that page → create one named `VoYP website`.
4. Copy the 16-letter password (no spaces).

Gmail can send about 500 emails a day, which is plenty to start.

## 3. Code — GitHub (10 min)

1. Go to **github.com** → sign up.
2. Top right **+ → New repository** → name `voyp-site` → **Private** → Create.
3. Put the code in it, either:
   - **Easiest:** tell Claude "I created the repo voyp-site" and connect GitHub when asked. Claude pushes the code for you.
   - **Or on a laptop:** unzip this folder → in the new repo click **uploading an existing file** → drag in everything inside the folder → Commit.

## 4. Go live — Vercel (10 min)

1. Go to **vercel.com** → Sign up → **Continue with GitHub**.
2. **Add New → Project** → pick `voyp-site` → **Import**.
3. Open **Environment Variables** and add each of these (name on the left, value on the right):

| Name | Value |
|---|---|
| `SUPABASE_URL` | Project URL from step 1 |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key from step 1 |
| `ADMIN_PASSWORD` | a long password for the editor dashboard |
| `SESSION_SECRET` | any 40+ random letters and numbers |
| `EDITOR_EMAIL` | voicesofyoungpolicymakersindia@gmail.com |
| `SMTP_HOST` | smtp.gmail.com |
| `SMTP_PORT` | 465 |
| `SMTP_USER` | voicesofyoungpolicymakersindia@gmail.com |
| `SMTP_PASS` | the 16-letter app password from step 2 |
| `NEXT_PUBLIC_SITE_URL` | for now, leave empty; you'll set it in step 6 |

4. Press **Deploy**. After ~2 minutes you get a free address like `voyp-site.vercel.app`. The site is live.

## 5. Your domain (10 min + waiting)

1. Buy **voicesofyoungpolicymakersindia.in** on GoDaddy (domain only, no hosting; untick add-ons; keep privacy on).
2. In Vercel → your project → **Settings → Domains** → add the domain. Vercel shows 1–2 DNS records.
3. In GoDaddy → **My Products → Domain → DNS** → add exactly the records Vercel shows (usually an **A** record and a **CNAME** for `www`). Delete GoDaddy's old "Parked" A record if there is one.
4. Wait 10 minutes to a few hours. Vercel turns the domain green and adds the padlock (HTTPS) automatically.

## 6. Final settings

1. Vercel → **Settings → Environment Variables** → set `NEXT_PUBLIC_SITE_URL` to `https://voicesofyoungpolicymakersindia.in` (no slash at the end).
2. **Deployments** → ⋯ on the latest one → **Redeploy**. (Do this every time you change a variable.)

## 7. Test everything (do this before telling anyone)

1. Open `/submit` on your phone, submit a test piece with an image using a different email of yours.
2. Check: the "writer" email got a confirmation with a private link; your Gmail got a "New submission" alert. (Check spam the first time and mark "Not spam".)
3. Open `/admin` → sign in with ADMIN_PASSWORD → open the piece → send a message → check the writer got it → reply from the private link → check you got it.
4. Press **Publish now** → **Make lead story** → open the homepage.
5. Subscribe to the newsletter on the homepage → check it appears under **Subscribers**.
6. Delete the test piece (type DELETE).

## Team (editor accounts)

Run this once in Supabase → SQL Editor:

```sql
create table if not exists editors (
  email text primary key,
  name text,
  created_at timestamptz not null default now()
);
alter table editors enable row level security;
```

Then, signed in as the owner, open **/admin/team** to add or remove editors.

- **Owner** = the email in `OWNER_EMAIL` (or `EDITOR_EMAIL` if not set): full access, including subscribers, team and delete.
- **Editors**: review, edit, message writers, publish. No subscribers, team or delete.
- Everyone signs in at **/admin/login** with their email and gets a one-time link (15 min).
- `ADMIN_PASSWORD` still works as the **owner's** backup sign-in.

## Profiles (photos and bios)

Run once in Supabase → SQL Editor (safe to run again):

```sql
alter table writers add column if not exists photo_url text;
alter table editors add column if not exists title text;
alter table editors add column if not exists bio text;
alter table editors add column if not exists photo_url text;
alter table editors add column if not exists show_public boolean not null default true;
```

- Writers edit their photo, city and bio from the private link in their email.
- Editors and the owner use **My profile** in the dashboard; editors can appear under "Editorial team" on the About page.

## Sign in with Google

1. console.cloud.google.com → create a project → **APIs & Services → OAuth consent screen**: External, app name, support email, add your domain; publish the app.
2. **Credentials → Create credentials → OAuth client ID → Web application**.
   Authorized redirect URI: `https://www.voicesofyoungpolicymakersindia.org/api/auth/google/callback`
3. In Vercel add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, then Redeploy.
4. The login page then shows **Sign in with Google**. Only the owner email and editors on the Team page get in.

## Day-to-day

- **New submission?** You get an email. Open `/admin`, read, message the writer, publish.
- **Lead story:** on a published piece, press **Make lead story**.
- **Fix a typo after publishing:** open it in `/admin`, edit, **Save changes**. The live page updates within a minute.
- **Writer's name/bio:** edit them on any of their pieces in `/admin`.
- **Newsletter:** Subscribers → Download CSV → import into MailerLite (free) to send the weekly brief.

## Writing format (for editors)

Blank line = new paragraph · `**bold**` · `*italic*` · `[link text](https://...)` · `## Subheading` · `> quote`
