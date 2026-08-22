# ROMAYA AI

**Imagine. Generate. Transform.**

A premium AI image-generation studio built with Next.js 14, TypeScript, Tailwind CSS, Framer Motion, and Supabase. Image generation runs entirely through a hosted cloud API (NVIDIA NIM, with OpenRouter as a fallback) — nothing runs on your own GPU.

---

## 1. Requirements

- Node.js 18.18 or newer ([nodejs.org](https://nodejs.org))
- A free [Supabase](https://supabase.com) account
- A free or paid API key for one image provider:
  - **NVIDIA NIM** (recommended, has a free tier): [build.nvidia.com](https://build.nvidia.com) → FLUX.1-dev
  - **OpenRouter** (optional fallback): [openrouter.ai](https://openrouter.ai)
- A free [Vercel](https://vercel.com) account, for deployment
- Git and a GitHub account, for deployment

## 2. Install Node.js

Download the LTS installer from [nodejs.org](https://nodejs.org) and confirm it worked:

```bash
node -v
npm -v
```

## 3. Install dependencies

From the project folder:

```bash
npm install
```

## 4. Create a Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) → **New Project**.
2. Choose a name, a database password, and a region. Wait ~2 minutes for provisioning.
3. In the dashboard, go to **Project Settings → API**. You'll need:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 5. Create the database tables and storage bucket

1. In the Supabase dashboard, open **SQL Editor**.
2. Open `supabase/schema.sql` from this project, copy its full contents, paste into the SQL Editor, and click **Run**.

This creates:
- The `generations` table with Row Level Security (a user can only ever read/write their own rows).
- A public `generations` storage bucket, with policies so users can only upload/delete inside their own folder.

## 6. Configure authentication

Supabase Auth (email + password) works out of the box — no extra setup required. Optionally, in **Authentication → URL Configuration**, set your **Site URL** to your Vercel domain once deployed (step 13), so password-reset and confirmation emails redirect correctly.

## 7. Get NVIDIA API credentials

1. Go to [build.nvidia.com](https://build.nvidia.com) and sign in (free).
2. Open the **FLUX.1-dev** model page.
3. Click **Get API Key** and copy it.
4. This is your `NVIDIA_API_KEY`.

NVIDIA's NIM platform offers free API credits for evaluation — check current limits on their site, as free-tier terms can change.

## 8. Optional: OpenRouter configuration

Only needed if you want a fallback provider.

1. Create an account at [openrouter.ai](https://openrouter.ai).
2. Go to **Keys** → create a new key → copy it as `OPENROUTER_API_KEY`.
3. Add credit to your OpenRouter account if the model you choose isn't free (check the model's pricing page).

To switch providers, change `IMAGE_PROVIDER` in your environment to `nvidia` or `openrouter`.

## 9. Create `.env.local`

Copy the example file:

```bash
cp .env.example .env.local
```

Then open `.env.local` and fill in every value:

```
IMAGE_PROVIDER=nvidia
NVIDIA_API_KEY=your-nvidia-key
OPENROUTER_API_KEY=

NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

**Never commit `.env.local`.** It's already in `.gitignore`.

## 10. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 11. Build

```bash
npm run build
```

This must succeed with zero errors before deploying. (It needs network access to Google Fonts during the build — this is normal and works automatically on Vercel.)

## 12. Push to GitHub

```bash
git init
git add .
git commit -m "Initial ROMAYA AI commit"
git branch -M main
git remote add origin https://github.com/<your-username>/romaya-ai.git
git push -u origin main
```

## 13. Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repo.
2. Vercel auto-detects Next.js — leave the build settings as default.
3. Before deploying, add the environment variables (step 14).
4. Click **Deploy**.

Or via CLI:

```bash
npm install -g vercel
vercel login
vercel --prod
```

## 14. Vercel environment variables

In your Vercel project → **Settings → Environment Variables**, add each of these (same values as `.env.local`):

| Key | Value |
|---|---|
| `IMAGE_PROVIDER` | `nvidia` |
| `NVIDIA_API_KEY` | your NVIDIA key |
| `OPENROUTER_API_KEY` | (optional) |
| `NEXT_PUBLIC_SUPABASE_URL` | your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon key |

Redeploy after adding variables (Vercel does this automatically on save, or trigger it manually from the Deployments tab).

## 15. Troubleshooting

**Build fails with a Supabase client error during static generation**
Your `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are missing or malformed. Double-check step 9 (local) or step 14 (Vercel).

**"Image generation is not configured yet"**
`IMAGE_PROVIDER` doesn't match a configured key — e.g. it's set to `nvidia` but `NVIDIA_API_KEY` is empty.

**Generated images don't persist / history is empty**
Confirm you ran the full `supabase/schema.sql` script — specifically the storage bucket and policies section, not just the table.

**"Image generation temporarily unavailable"**
The provider API call failed (bad key, model down, or you're out of credits). Check your provider dashboard for the actual error — it's deliberately not shown to the browser for security.

**Auth emails never arrive**
Check Supabase → Authentication → Logs. In development, Supabase's default email service can be slow or filtered as spam — check your spam folder first.

**Slow first generation**
NIM/GPU-hosted models can take 15–30 seconds on a cold model instance. The studio's loading states are designed to make this feel intentional, not broken.

---

## Architecture notes

- **Provider abstraction**: `lib/providers/` defines an `ImageProvider` interface. `nvidia.ts` and `openrouter.ts` each implement it; `index.ts` picks one based on `IMAGE_PROVIDER`. Adding a third provider means writing one new file and one new `if` branch — nothing else in the app changes.
- **Security**: API keys are read only in server-side route handlers (`app/api/generate/route.ts`), never in `NEXT_PUBLIC_*` variables or client components. The authenticated user's identity comes from the verified Supabase session cookie, never from the request body.
- **Storage fallback**: If a Supabase Storage upload fails, `/api/generate` still returns the image as a data URL rather than failing the whole request — the generation succeeds, it just isn't saved to history that round.
- **Rate limiting**: `lib/rate-limit.ts` is an in-memory, per-instance limiter — good enough to stop rapid double-submits on a single warm serverless instance, but not a durable guarantee under real traffic. Documented as a known limitation rather than silently overstating it.
- **Not implemented (by design, for the 2-day MVP scope)**: payments, subscriptions, teams, admin dashboards, mask-based inpainting/editing.
