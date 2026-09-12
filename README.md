# OneRoll

**One event. One roll. Endless memories.**

OneRoll is a premium black-and-white global event memory platform for weddings, birthdays, family events, school functions, college events, corporate events, travel groups, religious events, sports events, and private or public gatherings.

## Current Stack

- Web frontend deployed on Vercel
- Native Android app in Kotlin + Jetpack Compose
- Supabase Auth, Database, Row Level Security, and Storage
- Vercel API routes for auth, events, uploads, AI, and email flows
- Resend email with Mailgun fallback
- OpenAI-powered AI tagging/search when `OPENAI_API_KEY` is configured
- Google Play Billing, PayHere, and Razorpay placeholders for future payment verification

## What Was Added For The V1 Master Prompt

- Premium web app shell using `vercel/public/css/app.css`, `vercel/public/js/pages.js`, and `vercel/public/js/app.js`
- Landing page buttons connected to real app routes
- Supabase-compatible web SaaS schema: `supabase/web_saas_schema.sql`
- Auth routes: signup, login, logout, forgot/reset password, email verification
- Dashboard routes: Dashboard, Events, Create Event, Gallery, Members, Profile, Settings, Storage, Billing, Notifications, Sign Out
- Event APIs: create, edit, delete, members, uploads, gallery
- AI endpoint for real OpenAI tagging when configured
- Email fallback architecture: Resend first, Mailgun fallback

## Supabase Setup

Run both SQL files in Supabase SQL Editor:

```text
supabase/schema.sql
supabase/web_saas_schema.sql
```

These create the Android-compatible tables plus the web SaaS tables:

- `profiles`
- `events`
- `members`
- `photos`
- `photo_tags`
- `album_themes`
- `print_orders`
- `payments`
- `email_verification_tokens`
- `password_reset_tokens`

Storage buckets:

- `event-photos`
- `photos`

## Vercel Environment Variables

Set these in Vercel Project Settings -> Environment Variables:

```text
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
APP_URL
EMAIL_FROM
RESEND_API_KEY
MAILGUN_API_KEY
MAILGUN_DOMAIN
OPENAI_API_KEY
```

Use `.env.example` inside the `vercel` folder as the template.

Important: never put the Supabase service role key in Android or public frontend code. Put it only in Vercel environment variables.

## Deploy Web

```powershell
cd C:\Users\Lokishan\OneDrive\Desktop\OneRoll\vercel
npx vercel deploy --prod
```

## Web Routes

- `/` landing page
- `/signup`
- `/login`
- `/forgot-password`
- `/reset-password`
- `/verify-email`
- `/dashboard`
- `/events`
- `/events/create`
- `/events/:id`
- `/events/:id/gallery`
- `/events/:id/members`
- `/events/:id/settings`
- `/profile`
- `/settings`
- `/notifications`
- `/storage`
- `/billing`

## Android Setup

Open this folder in Android Studio:

```text
C:\Users\Lokishan\OneDrive\Desktop\OneRoll
```

Make sure `local.properties` contains:

```properties
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-supabase-publishable-key
VERCEL_API_BASE=https://your-vercel-domain.vercel.app
```

## Production Notes

- AI features are real only when `OPENAI_API_KEY` is configured.
- Email verification/reset flows require Resend or Mailgun keys.
- Payment provider verification should be completed in Vercel using provider webhooks.
- The product design is original OneRoll branding and does not copy competitor assets, names, icons, or wording.
