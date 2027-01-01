# Akshat — Roblox Animator & Technical Developer Portfolio

High-converting, dark cinema-suite portfolio website built for **Akshat (`dev.akshat`)** with React, TypeScript, Vite, and Tailwind CSS.

- **Live (Netlify):** https://akshatportfoliorbx.netlify.app/
- **Live (GitHub Pages):** https://akshatrbx.github.io/akshat-portfolio/
- **YouTube Showcase:** https://www.youtube.com/@RealAkshatrbx

## Design System

- **60-30-10 Color System**: Deep obsidian charcoal (`#090B0E` / `#0D1015`), elevated dark slate surfaces (`#12161D` / `#171C25`) with subtle 1px borders (`#1F2632`), and electric blue (`#2563EB` / `#60A5FA`) reserved for primary CTAs, active nav/tab states, key visit-count highlights, and hover states.
- **Typography**: `Space Grotesk` for headings and `IBM Plex Mono` for body copy, metadata, stats, and pricing.

## Features

- **5-Part Conversion Hero**: Outcome-focused headline, strict Animation & Technical Dev positioning (no VFX commissions), `Book a Commission` CTA, 16:9 featured showreel slot synced from Admin, and live `6B+` visit trust signal.
- **Dynamic Showreel & Animation Clips**: Automatic embed parser for YouTube (`watch`, `youtu.be`, `shorts`, `embed`), Streamable, Google Drive (`/view` → `/preview`), Veed, and X external preview cards.
- **Contributed Projects**: Filterable tabs (`All`, `Animation`, `Engineering`, `Past Credits`) leading with *The-Untitled Infection*.
- **Services & Pricing**: Short-term Robux banner and 4-column long-term revenue-share partnership table (`Starter 2%`, `Growth 3%`, `Pro 4% — Best Fit`, `Full Partner 5%`).
- **Commission Form (Discord Webhook)**: Sends rich Discord Embed JSON payloads via `POST`, validates required inputs, shows loading/success/fallback states, and records every inquiry in the Admin log so nothing is lost.
- **Hidden Admin Area (`/admin` or `#/admin`)**: Password-protected dashboard accessible from the subtle `Admin` link in the bottom-right footer.
  - Full Video Manager CRUD (add, edit, reorder up/down, toggle Featured Hero Showreel, delete, live embed preview)
  - Discord Webhook URL config + **Send Test Webhook** button
  - Availability badge toggle (`Open for Commissions` vs. `Commissions Closed / Waitlist`)
  - Recent Inquiries Log with JSON export

## Hosting on GitHub Pages

This project is pre-configured for **GitHub Pages** with relative asset paths (`base: './'` in `vite.config.ts`), hash-safe `/admin` routing (`#/admin`), and an automatic deploy workflow at `.github/workflows/deploy.yml`.

1. Create a new repository on GitHub (for example `akshat-portfolio`).
2. Push this project folder to the `main` branch (`.gitignore` already excludes `node_modules/`, `dist/`, and `.env`):

   ```bash
   git init
   git add .
   git commit -m "Initial portfolio site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

3. On GitHub, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. After the workflow finishes, your site will be live at `https://<your-username>.github.io/<your-repo>/` (and the Admin Area at `/#/admin`).

## Important GitHub Pages Limitations (Static Hosting)

Because GitHub Pages serves static files only with no backend database:

- **Never commit real secrets** (`.env`, Discord Webhook URL, or real passwords) to a public repository, and do not put sensitive webhooks into public `VITE_*` build secrets—they are baked into client-side JavaScript that anyone can inspect.
- **Per-browser storage**: Videos, webhook settings, availability status, and inquiry logs saved inside `#/admin` are stored in `localStorage` in *that browser only*. To publish updated videos to *all* visitors when using GitHub Pages, either update the starter entries in `src/data/seed.ts` and push to `main`, or connect a lightweight backend/database (e.g., Supabase/Firebase).
- **Safe Discord Webhook submissions**: For real visitors to submit the Commission Form without exposing your Discord Webhook URL, route the form `POST` through a free serverless proxy (such as a Cloudflare Worker, Vercel Function, or Netlify Function).

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Environment Variables & Security Note

Copy `.env.example` to `.env` if you want to customize defaults locally:

- `VITE_ADMIN_PASSWORD` (optional override; hashed check is configured by default)
- `VITE_DISCORD_WEBHOOK_URL` (optional pre-configured webhook URL)

> **Important before deploying publicly:** Variables prefixed with `VITE_` and client-side `localStorage` state run in the browser. For real multi-device public production, move admin authentication, showcase/inquiry persistence, and the Discord Webhook `POST` request behind a secure server-side API endpoint (e.g., serverless function or backend server).
