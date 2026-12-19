# Academic Portfolio Website

A responsive single-page portfolio for a university lecturer, built with **React + Vite**, **Tailwind CSS v4**, and **Lucide React** — with a built-in **Sveltia CMS** dashboard at `/admin/` so every section, publication, CV, image, link, and SEO tag can be edited from the browser. Content is stored as JSON in Git and deployed on **Vercel**, which also hosts the small **email + password login** endpoint that gates the CMS.

> **Important — placeholder content**
> No real lecturer details were supplied, so every factual item is an editable placeholder. Placeholder copy uses `Full Name`, `FN`, `full.name@university.example`, and bracketed tokens such as `[University Name]`. The six sample publications are flagged `isSample: true` in `content/publications/` and shown with a visible “Sample placeholder” badge and notice banner. The bundled CV PDF is watermarked **“PLACEHOLDER DOCUMENT — NOT A REAL CURRICULUM VITAE”**. Replace everything before publishing.

---

## Features

- **13-section single-page site**: Navbar, Hero, About, Teaching, Research, Publications, Experience, Qualifications, Achievements, Conferences & Activities, Professional Profiles, Contact, Footer.
- **Sveltia CMS dashboard at `/admin/`**: edit every section, upload media, download/replace the CV, and manage SEO metadata. No React changes or rebuilds for content edits.
- **Branded email + password login**: `/admin/` shows a simple login page first. Credentials are verified on the server by `POST /api/login` (scrypt hash, timing-safe compare, per-IP rate limiting, same-origin check). Only after that does the page load Sveltia CMS and seed its session with the repository-scoped GitHub token. Only the fine-grained token and password hash configured below are needed — no GitHub developer application or client secret.
- **Git-based content**: page copy lives in `content/*.json`, one file per publication in `content/publications/`, and uploads in `public/uploads/`. Every CMS save commits to GitHub, which triggers a Vercel redeploy.
- **Publications tools**: live search (title, authors, venue, abstract, keywords, year), category filters with counts, year sorting (newest/oldest), result summary, empty state, and reset.
- **Working CV download** with a sensible filename, managed from the CMS.
- **Professional profiles** render only when a real URL is entered; otherwise an honest empty state is shown.
- **Contact form** with inline validation, accessible error messaging, loading/success/error states, and a delivery adapter (`src/services/contactService.js`) that either POSTs JSON to a configured endpoint or opens the visitor's email app with the message pre-filled — it never pretends a message was sent.
- **SEO managed in the CMS**: a Vite plugin injects `<title>`, description, Open Graph, and Twitter/X tags into `index.html` at dev and build time from `content/site.json`.
- **Accessible**: semantic landmarks, one `h1`, skip link, visible focus styles, labelled controls, `aria-current`/`aria-expanded`/`aria-live`, verified colour contrast, reduced-motion support.
- **Fast and lightweight**: no router, no animation libraries, no icon bloat beyond tree-shaken Lucide icons; local SVG artwork; lazy-loaded below-the-fold images; the Sveltia CMS script is requested only on `/admin/`, and only at boot time.

---

## Tech Stack

| Purpose | Tool |
| --- | --- |
| UI | React 19 |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | Lucide React |
| CMS | Sveltia CMS 5.10.0 — pinned CDN script, loaded only on `/admin/` (no npm dependency) |
| CMS backend | GitHub REST / GraphQL API using a repository-scoped fine-grained personal access token |
| Login API | Vercel Node.js Function (`api/login.js`) + shared `lib/admin-auth.js`; Node built-in `crypto` scrypt, zero extra dependencies |
| Fonts | Google Fonts — Playfair Display (headings) & Inter (body) |

No React Router is used: the site is a single page with in-page anchors, and `/admin/` is a separate static HTML page. No new npm packages were added for the login flow.

---

## Getting Started

### Prerequisites

- **Node.js 20.19+ or 22.12+** (developed on Node 24) and npm.
- A Chromium browser (Chrome or Edge) for local CMS editing via **Work with Local Repository**.
- Optional for deploying the login-enabled CMS: a GitHub account with write access to the repository plus a free [Vercel](https://vercel.com) account.

### Install and run

```bash
npm install
npm run dev
```

- Site: `http://localhost:5173`
- CMS: `http://localhost:5173/admin/` (see [Editing content](#editing-content))

To try the email + password sign-in locally, copy `.env.example` to `.env.local` and fill in `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `GITHUB_CMS_TOKEN` (see [Option B](#option-b--email--password-sign-in) below).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server (site, `/admin/`, and the local `/api/login` endpoint). |
| `npm run build` | Create the production build in `dist/`. |
| `npm run preview` | Serve the production build locally for a final check (also serves `/api/login` from `.env.local`). |
| `npm run hash-password` | Generate the `ADMIN_PASSWORD_HASH=scrypt:...` value for the login page (hidden prompt; also accepts piped stdin or an argument). |
| `npm run generate:cv` | Regenerate the clearly-marked placeholder CV PDF at `public/uploads/full-name-academic-cv.pdf`. **Overwrites any CV at that path.** |
| `npm run test:auth` | Run the zero-dependency checks for the admin login (hashing, origin check, rate limiter, route responses, hash CLI). |

---

## Project Structure

```text
.
├── api/
│   └── login.js                # Vercel Function: POST /api/login (email + password → GitHub token)
├── lib/
│   └── admin-auth.js           # Shared login logic: scrypt hashing/verification, rate limiter, origin check, GitHub token check, routeLogin (tested by scripts/test-admin-auth.mjs)
├── content/                    # CMS-managed JSON — the site's single source of truth
│   ├── site.json               # Identity, contact, CV, images, navigation, footer links, SEO
│   ├── home.json               # Hero + About sections
│   ├── teaching.json  research.json  publications.json  experience.json
│   ├── qualifications.json  achievements.json  conferences.json
│   ├── academic-profiles.json  contact.json
│   └── publications/           # One JSON file per publication; filename = entry id/slug
├── public/
│   ├── admin/
│   │   ├── index.html          # Branded login page + gated Sveltia boot, loading overlay, error fallback, local-mode entry
│   │   └── config.yml          # Sveltia CMS configuration (GitHub backend, auth_methods: [token], collection + 11 singletons)
│   ├── uploads/                # CMS media uploads + placeholder portrait, visuals, events and CV
│   ├── images/og-image.png     # Bundled social share preview (1200×630) + brand assets
│   ├── favicon.ico / favicon.svg / apple-touch-icon.png
│   └── robots.txt              # Disallows /admin/ and /api/
├── scripts/
│   ├── vite-plugin-seo.mjs     # Injects SEO/OG/Twitter meta from content/site.json at dev + build time
│   ├── vite-plugin-admin.mjs   # Dev/preview middleware: serves /admin/ with no-store/noindex and runs /api/login via lib/admin-auth.js
│   ├── hash-admin-password.mjs # CLI behind `npm run hash-password`
│   ├── test-admin-auth.mjs     # Login checks (npm run test:auth)
│   ├── generate-placeholder-cv.mjs
│   └── generate-brand-assets.ps1   # Regenerates monogram icons + OG image (Windows)
├── src/
│   ├── components/             # Navbar, Hero, About, Teaching, Research, Publications, Experience, Qualifications,
│   │   │                       # Achievements, Conferences, AcademicProfiles, Contact, Footer, ui/
│   ├── data/lecturerData.js    # Read-only loader that imports content JSON and builds the site data object
│   ├── hooks/useActiveSection.js
│   ├── pages/Home.jsx
│   ├── services/contactService.js
│   └── App.jsx  main.jsx  index.css
├── .env.example                # Documents contact endpoint + server-only admin login variables
├── vercel.json                 # Framework/build settings, /admin redirect, noindex + no-store headers
├── vite.config.js
└── index.html                  # HTML shell (SEO tags are injected by the plugin), fonts, favicons
```

---

## CMS Architecture

```text
 Browser (/admin/)                              Vercel project                         GitHub
 ┌───────────────────────────────┐   POST     ┌──────────────────────────────┐  GET   ┌─────────────────┐
 │ public/admin/index.html        │ ─────────▶ │ POST /api/login (api/login.js)│ ──────▶ │ api.github.com  │
 │ branded email + password form  │ {email,    │  lib/admin-auth.js:          │  /user  │ GET /user       │
 │ (Sveltia script NOT loaded yet)│  password} │  same-origin + JSON checks   │ ◀────── │ 200 / 401 / 403 │
 │                                │ ◀───────── │  scrypt verify + dummy hash  │         └─────────────────┘
 │ seeds localStorage             │ 200 {token}│  per-IP rate limit (5/15min) │
 │ sveltia-cms.user               │  or 4xx/5xx└──────────────────────────────┘
 └───────────────┬───────────────┘
                 │ injects pinned Sveltia 5.10.0 <script>, calls CMS.init()
                 ▼
 ┌───────────────────────────────┐   Authorization: token <PAT>   ┌──────────────────────────────┐
 │ Sveltia CMS 5.10.0 dashboard   │ ─────────────────────────────▶ │ GitHub REST / GraphQL API    │
 │ reads config.yml + content/    │  read content, commit to main  │ bigphysiology-coder/         │
 └───────────────────────────────┘                                │ simple-website (main)        │
                                                                   └──────────────┬───────────────┘
                                                                                  │ push
                                                                         ┌────────▼────────┐
                                                                         │ Vercel redeploy │
                                                                         └─────────────────┘
```

### Login page and client boot (`public/admin/index.html`)

- **Nothing CMS-related runs before sign-in.** The page ships with `window.CMS_MANUAL_INIT = true`. On a fresh visit it shows only the branded card (email, password with Show/Hide toggle, submit button, error/notice regions, and on localhost a small “Local development” box). No Sveltia script tag exists and no `unpkg.com` request is made.
- **Client-side validation first:** empty email, malformed email, empty password, or an over-long password show inline messages and focus the offending field without calling the API. Errors clear as you type. The form uses `novalidate`, `autocomplete="username"` / `"current-password"`, `role="alert"` for errors, and `role="status"` for notices.
- **Submitting** disables the button, shows “Signing in…”, locks the inputs, and sends `POST /api/login` with JSON `{ "email", "password" }`, `Accept: application/json`, and `credentials: 'same-origin'`. Responses map to plain-language messages (see [Login API responses](#login-api-responses)).
- **On success** the password field is cleared and reset to hidden, then the returned token is written to `localStorage['sveltia-cms.user']` as `{"backendName":"github","token":"…"}` (legacy `decap-cms-user` / `netlify-cms-user` keys are removed). If `localStorage` is blocked, the page stays on the login form and explains that site data must be allowed.
- **Booting the dashboard:** the login card is replaced by a “Opening the dashboard” overlay, an async `<script src="https://unpkg.com/@sveltia/cms@5.10.0/dist/sveltia-cms.js" data-sveltia-cms="5.10.0">` is appended, and `CMS.init()` is called when it loads. Sveltia reads the seeded token, loads `config.yml`, verifies the token with GitHub `GET /user`, and stores the full profile (`id`, `name`, `login`, `email`, …) back into `sveltia-cms.user`. If the script fails to load or `CMS.init()` throws, the overlay switches to an error alert with a **Return to sign in** button.
- **Returning visits** with a usable cached profile skip the login card entirely and boot straight into the dashboard while Sveltia revalidates the token with GitHub.
- **Session watcher:** while the page is booting, a small watcher checks the cached profile every 700 ms. If Sveltia clears or rejects it (token expired/revoked, token rejected by GitHub, Sveltia falls back to its own sign-in screen, or sign-out from the dashboard), the page stores a notice in `sessionStorage` and navigates to `/admin/?login`, which clears the cached session and shows the login page with a notice. A seeded session that never finishes (for example GitHub unreachable) is given up after ~20 seconds.
- **`/admin/?login`** is the explicit “sign out / switch account” URL: it removes the cached profile and local-mode flag, strips `?login` from the address bar, and shows the login page.
- **Local dev/preview:** `scripts/vite-plugin-admin.mjs` serves `/admin` and `/admin/` HTML with `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`, and `Referrer-Policy: strict-origin-when-cross-origin`, and handles `/api/login` with the same `routeLogin` function, loading `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `GITHUB_CMS_TOKEN` from `.env.local` / the process environment. No redirects are used, so `?login` / `?local=1` behave the same as in production.

### The `/api/login` endpoint (`api/login.js` → `lib/admin-auth.js`)

Vercel auto-detects `api/login.js` as a Node.js Function. The handler delegates to `routeLogin` with a module-level rate limiter and `process.env`; the same function runs under `npm run dev`, `npm run preview`, and `vercel dev`.

| Check (in order) | Result on failure |
| --- | --- |
| Method must be `POST` | `405 { "error": "method_not_allowed" }` + `Allow: POST` |
| `Origin` (when sent) must match the request host — scheme from `X-Forwarded-Proto` or an encrypted socket, host from `X-Forwarded-Host` / `Host` | `403 { "error": "forbidden_origin" }` |
| `Content-Type` must be `application/json` | `415 { "error": "unsupported_media_type" }` |
| `ADMIN_EMAIL`, `GITHUB_CMS_TOKEN`, and a valid `ADMIN_PASSWORD_HASH` must be configured | `503 { "error": "not_configured" }` |
| Per-client-IP limit: max 5 recorded failures per 15 minutes | `429 { "error": "too_many_attempts" }` + `Retry-After` (seconds) |
| JSON body ≤ 4096 bytes, object with non-empty string `email` (≤ 254) and `password` (≤ 256) | `400 { "error": "invalid_request" }` |
| Email (trimmed, lowercased) and password must match; scrypt verification runs against a dummy hash when the email is wrong | record a failure → `401 { "error": "invalid_credentials" }` |
| `GITHUB_CMS_TOKEN` is checked with `GET https://api.github.com/user` | GitHub `401`/`403` → `503 { "error": "token_invalid" }`; network error or other non-OK status → `502 { "error": "token_check_failed" }` |
| Success | reset that IP's failure bucket → `200 { "token": "<GITHUB_CMS_TOKEN>" }` |

- **Password hashing:** Node's built-in `scrypt` with `N=16384, r=8, p=1`, a 64-byte derived key, a fresh 16-byte random salt per hash, and Unicode NFKC normalization of the password. The stored format is `scrypt:N:r:p:<salt base64url>:<hash base64url>`; the parser rejects malformed, non-canonical, or out-of-range parameters. Verification uses `crypto.timingSafeEqual`; the email comparison is also timing-safe, and a wrong email still runs a full scrypt verification against a dummy hash so response time does not reveal whether the email is right.
- **Rate limiting:** only wrong-email/wrong-password attempts count as failures (5 per client IP per 15-minute window). A successful sign-in clears that IP's failures; token-verification failures (`token_invalid`, `token_check_failed`) neither add nor clear failures, so a misconfigured server token cannot lock the admin out. The client IP is the first `X-Forwarded-For` entry, then `X-Real-IP`, then the socket address. The limiter is an in-memory `Map` per warm instance — see [Security notes](#security-notes).
- **Response headers on every API response:** `Content-Type: application/json; charset=UTF-8`, `Cache-Control: no-store, max-age=0`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`. No CORS headers are sent and the token never appears in an error body or log line.
- **Origin check note:** browsers always send `Origin` on cross-origin POSTs, so comparing it to the request host blocks other sites from using the endpoint from a browser. Requests without `Origin` (curl, server-to-server, tests) pass this check; the password is still required. In plain Node (no `X-Forwarded-Proto`, unencrypted socket) either `http` or `https` is accepted for the same host.

#### Login API responses

The login page maps every response to a fixed message and never seeds a token or loads Sveltia CMS on failure:

| Status | `error` code | What the login page shows |
| --- | --- | --- |
| `200` | — | Seeds `sveltia-cms.user` with `{ "backendName": "github", "token": … }` and boots Sveltia. |
| `401` | `invalid_credentials` | “That email or password is not correct. Check both and try again.” |
| `429` | `too_many_attempts` | “Too many failed sign-in attempts. Try again in 5 seconds.” (or “Try again in about N minutes.” using `Retry-After`; with no usable header: “Wait a few minutes and try again.”) |
| `503` | `not_configured` | “Admin sign-in is not configured on the server yet. Add ADMIN_EMAIL, ADMIN_PASSWORD_HASH, and GITHUB_CMS_TOKEN to the environment, then try again.” |
| `503` | `token_invalid` | “The GitHub token saved on the server was rejected. Replace GITHUB_CMS_TOKEN with a valid fine-grained token for this repository, then try again.” |
| `502` | `token_check_failed` | “GitHub could not be reached to verify the server token. Wait a moment and try again.” |
| `403` | `forbidden_origin` | “The sign-in request was blocked because it did not come from this site. Reload /admin/ and try again.” |
| `400`, `415`, `405` | `invalid_request`, `unsupported_media_type`, `method_not_allowed` | “The sign-in request could not be read. Reload the page and try again.” |
| `404` | (no matching code) | “The sign-in service is not available here. Open /admin/ on the deployed Vercel site, or use the local dev server (npm run dev).” |
| `5xx` | other / non-JSON | “The sign-in service hit an unexpected error. Try again in a moment.” |
| `200` | missing or empty `token` | “Sign-in failed because the server returned an unexpected response. Try again in a moment.” |
| — | network failure | “Could not reach the sign-in service. Check your connection and try again.” |

After every failure the page stays on the login form, keeps the entered email and password, re-enables and focuses the submit button, and clears the busy/read-only states.

### Sveltia configuration (`public/admin/config.yml`)

- `backend: github`, `repo: bigphysiology-coder/simple-website`, `branch: main`, `auth_methods: [token]`. The `auth_methods` restriction keeps Sveltia's own entrance screen from offering a GitHub sign-in button; the only normal way in is the branded login page above. There is no `auth_endpoint` because this project does not use Sveltia's built-in GitHub redirect sign-in flow.
- Media settings: `media_folder: public/uploads`, `public_folder: /uploads`.
- One `publications` collection and 11 file collections (singletons):

| CMS panel | File | Controls |
| --- | --- | --- |
| **Publications** (collection) | `content/publications/<slug>.json` | One entry per publication; the filename is the id/slug |
| **Site Settings & SEO** | `content/site.json` | Identity, contact details, CV file + filename, hero portrait, About visual, navigation, footer links, footer tagline, SEO & social sharing |
| **Home (Hero & About)** | `content/home.json` | Hero eyebrow/intro/buttons/focus card/pillars, About paragraphs, philosophy callout, quick facts, expertise, image badge, quick links |
| **Teaching** | `content/teaching.json` | Courses (code, title, level, summary, icon) and teaching approach/mentorship blocks |
| **Research** | `content/research.json` | Research areas, current projects, objectives, collaboration call-out |
| **Publications Section** | `content/publications.json` | Section heading/description, sample notice, empty-state and no-items text |
| **Experience** | `content/experience.json` | Appointments timeline with highlights |
| **Qualifications** | `content/qualifications.json` | Education, professional certifications, training & workshops |
| **Achievements** | `content/achievements.json` | Awards, scholarships, grants, recognition cards |
| **Conferences & Activities** | `content/conferences.json` | Event cards (with optional image + fallback icon) and professional memberships |
| **Academic Profiles** | `content/academic-profiles.json` | Fixed platform list (Google Scholar, ORCID, ResearchGate, LinkedIn, Academia.edu, Institutional Profile); only non-empty URLs are shown |
| **Contact** | `content/contact.json` | Contact section heading, description, form title and note |

### Other moving parts

- **`src/data/lecturerData.js`** is a thin loader: it imports the section JSON files and globs `content/publications/*.json`, deriving each publication's `id` from its filename and sorting newest year first (alphabetical by id on ties). Components read the same `lecturerData` shape as before — **do not edit it for content changes; edit through the CMS.**
- **SEO plugin** — `scripts/vite-plugin-seo.mjs` runs on `transformIndexHtml` in dev and build, reading `content/site.json` → `seo` fresh each time (so even `npm run dev` reflects CMS SEO edits on reload). It emits title, description, author, robots, theme-color, Open Graph, Twitter/X, and optionally canonical / `og:url` / absolute image URLs when `siteUrl` is a valid `http(s)` URL. `og:image:width`/`height` (1200×630) are emitted only for the bundled `/images/og-image.png`. `ogTitle`/`ogDescription`/`twitterTitle`/`twitterDescription` fall back to `title`/`description` when empty. **No SEO tags are hard-coded in `index.html`.**
- **`vercel.json`** sets the Vite framework preset, build command/output, a permanent redirect `/admin` → `/admin/`, and `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store` for `/admin/*` and `/api/*`. Vercel auto-detects the `api/` directory as Node.js Functions.

---

## Editing Content

### Option A — Local repository mode (no sign-in, recommended while drafting)

Local repository mode needs no password and no GitHub token; it writes straight to your working tree. It is offered only on `localhost` / `127.0.0.1` / `::1`.

1. Start the dev server: `npm run dev`.
2. Open **`http://localhost:5173/admin/`** in **Chrome or Edge**. (Firefox/Safari lack the File System Access API; Brave requires enabling it first — Sveltia shows a link to the instructions.)
3. In the **Local development** box on the login page, click **Continue in local repository mode** (it links to `/admin/?local=1`). The page sets a per-tab `sessionStorage` flag, skips the login form, and boots Sveltia without any API call or cached token. No password or PAT is stored.
4. Sveltia's entrance screen lists **Work with Local Repository** (and **Sign In Using Access Token**, which you do not need). Click **Work with Local Repository**.
5. When the browser asks for permission, select the **root folder of this repository** (the folder containing `package.json`, `content/`, `public/`). The description under the button names the repository it expects (`simple-website`).
6. Edit content as normal and press **Save**. Files are written **directly into your working tree** (`content/**.json` and `public/uploads/`). Local Git committing is off by default; review with `git status` / `git diff`, then commit and push yourself. (An optional experimental *Local Git Commits* switch lives in the CMS settings if you want it to commit instead.)
7. With the site open at `http://localhost:5173`, Vite picks up the saved JSON/uploads immediately (reload the page if needed).

Local mode persists across reloads in the same tab (the `ap-admin-local-mode` session flag). To leave it and return to the login page, visit **`/admin/?login`**. Deployed sites (and non-local hostnames) never show the local box and ignore `?local=1`. Sveltia ignores the old Decap `local_backend` option — do not add it.

### Option B — Email + password sign-in

- **In production / preview:** open `https://<your-domain>/admin/`, enter `ADMIN_EMAIL` and the password whose hash is stored in `ADMIN_PASSWORD_HASH`, and click **Sign in**. This requires the one-time [CMS setup](#cms-setup-email--password-login--vercel) below. If the password is correct, the server also checks `GITHUB_CMS_TOKEN` against GitHub before the dashboard opens; a rejected token keeps you on the login page with a message explaining that the server token must be replaced.
- **Locally (dev server or preview build):** `npm run dev` and `npm run preview` both serve `/api/login` from `scripts/vite-plugin-admin.mjs`, so you can test the real login page without `vercel dev`. Copy `.env.example` → `.env.local` and fill in:

  ```env
  ADMIN_EMAIL=you@university.edu
  ADMIN_PASSWORD_HASH=scrypt:16384:8:1:...   # output of `npm run hash-password`
  GITHUB_CMS_TOKEN=github_pat_...            # fine-grained PAT for this repository
  ```

  Restart the dev/preview server after editing `.env.local`, open `http://localhost:5173/admin/` (or the preview URL), and sign in. The token must be a real token GitHub accepts (the endpoint calls `GET /user`); a placeholder produces “The GitHub token saved on the server was rejected…”. `npx vercel dev` works the same way.
- **Signing out / switching accounts:** visit **`/admin/?login`**, or sign out from Sveltia's own user menu (the watcher returns you to the login page with a notice). Signing out removes the cached token from this browser; it does not revoke the PAT on GitHub — revoke or rotate it on GitHub and update `GITHUB_CMS_TOKEN` if it may have leaked.

### How saving works

- After login, Sveltia talks to GitHub directly with `GITHUB_CMS_TOKEN` and commits to the configured branch (`main`) — there is no editorial workflow or staging step. Each save (and each media upload) is a commit authored by the **owner of the fine-grained PAT**; Vercel rebuilds and deploys automatically. Allow a minute or two for the live site to update.
- The PAT must belong to an account with write access to the repository (normally your own) and be scoped to **only** `bigphysiology-coder/simple-website` (or the repository you configure), with **Contents: Read and write** and **Metadata: Read-only** and an expiry date.
- **Media uploads** are committed to `public/uploads/` and referenced in content as `/uploads/<filename>`. Upload through the CMS media picker (or the field's upload button) rather than typing paths, unless you are swapping an existing placeholder file manually.
- **Deleting a sample publication:** open it in the CMS and delete it. Once no publication has **Mark as sample placeholder** switched on, the sample notice banner disappears and no badges are shown.

### Editing guide

| To change… | Open in CMS | Notes |
| --- | --- | --- |
| Name, initials, title, department, university, location | **Site Settings & SEO → Identity, Contact & Images** | `initials` must be 1–4 non-space characters. |
| Email, phone, postal address | **Site Settings & SEO → Identity, Contact & Images** | Email is validated; use an address you monitor. |
| CV PDF and download filename | **Site Settings & SEO → Identity, Contact & Images → CV PDF file / CV download filename** | See [CV, photos & SEO](#cv-photos--seo). |
| Hero portrait / About visual + alt text | **Site Settings & SEO → Identity, Contact & Images** | Turn off **Portrait is still a placeholder** after uploading a real portrait. |
| Navbar and footer sitemap links | **Site Settings & SEO → Primary navigation / Footer sitemap links** | Section is chosen from a dropdown (`&sectionOptions`); the URL hash matches the on-page section id. Reorder by dragging. |
| Footer tagline | **Site Settings & SEO → Footer** | |
| SEO / social metadata | **Site Settings & SEO → SEO & Social Sharing** | See [CV, photos & SEO](#cv-photos--seo). |
| Hero text, buttons, focus card, pillars | **Home (Hero & About) → Hero section** | Each pillar picks an icon from the CMS allow-list. |
| About paragraphs, philosophy callout, quick facts, expertise, quick links | **Home (Hero & About) → About section** | Quick-link anchors must look like `#teaching`. |
| Courses, teaching approach / mentorship blocks | **Teaching** | Course level is a select; icons are selectable. |
| Research areas, projects, objectives, collaboration call-out | **Research** | Project status is a select. |
| Publications intro text, sample notice, empty-state copy | **Publications Section** | |
| Experience timeline | **Experience** | Dates are free text so placeholder tokens like `[Month Year]` are allowed until confirmed. |
| Degrees, certifications, training | **Qualifications** | |
| Awards and recognition | **Achievements** | |
| Conferences, guest lectures, workshops, memberships | **Conferences & Activities** | Card image is optional; when empty, the navy panel shows the chosen fallback icon. |
| Profile links (Scholar, ORCID, ResearchGate, LinkedIn, Academia.edu, Institution) | **Academic Profiles** | The six platforms are fixed (no add/remove/reorder). Paste a full `https://` URL to activate a platform; clear it to hide it everywhere (Profiles section, footer icons, Contact panel). |
| Contact section copy | **Contact** | Form fields themselves are part of the site code. |

**Icons:** icon fields are dropdowns limited to the icons the site actually bundles in `src/components/ui/Icon.jsx` (`iconMap`). In `public/admin/config.yml`, icon selects reuse the YAML anchor `&iconOptions` (defined once under the hero pillars and referenced elsewhere as `*iconOptions`), and the section select uses `&sectionOptions` (defined under Primary navigation and referenced by Footer sitemap links). To add another icon: import it and register it in `iconMap` in `src/components/ui/Icon.jsx`, then add its exact name to the `&iconOptions` list in `public/admin/config.yml`. YAML anchors must stay defined **before** they are referenced.

---

## Adding Publications

1. Open `/admin/` (local or signed-in) and choose **Publications** in the left sidebar.
2. Click **New Publication** (or open an existing entry).
3. Fill in the fields:

   | Field | Required | Notes |
   | --- | --- | --- |
   | **Title** | Yes | Also used as the entry summary on the collection list alongside the year. |
   | **Category** | Yes | One of `Journal Articles`, `Conference Papers`, `Books and Book Chapters`, `Research Reports`. Controls the badge colour and filter button. |
   | **Authors** | Yes | Comma-separated, in publication order. |
   | **Year** | Yes | Integer 1900–2100; the list sorts newest first by default. |
   | **Venue or publication details** | Yes | Journal name, proceedings, publisher, or commissioning body plus volume/issue/pages/report number. |
   | **DOI (optional)** | No | Without the `https://doi.org/` prefix (e.g. `10.1000/xyz123`). |
   | **External link URL (optional)** | No | Full `https://` link to the publisher page; takes priority over the DOI link. |
   | **PDF upload (optional)** | No | Uploaded to `/uploads/`; shows a second “Download PDF” link. |
   | **Abstract or summary** | No | Shown on the card when present; also searchable. |
   | **Keywords** | No | List of individual keywords; searchable. |
   | **Mark as sample placeholder** | No | Keep **off** for real publications. On = visible “Sample placeholder” badge + notice banner. |

4. The entry's **filename (slug)** is generated from the title when you first save; it becomes the publication `id` in `content/publications/<slug>.json`. Rename the entry if you want a cleaner URL/id. Each file omits empty optional fields (`doi`, `url`, `pdf`) and stores no `id` — the loader derives it.
5. Save. **View publication** appears only when `url` or `doi` is set; **Download PDF** appears only when `pdf` is set. Both open in a new tab with `rel="noopener noreferrer"`.
6. **Removing the samples:** delete the six entries whose ids start with `sample-` (or replace their contents with your verified works and turn **Mark as sample placeholder** off). When no entry is flagged `isSample`, the notice banner and badges disappear automatically.
7. **No publications yet?** With zero files in `content/publications/`, the section shows the honest “Publications will be listed here” state (copy editable in **Publications Section**). With entries but no search match, the “No publications found” empty state appears with a reset button.

**Changing categories:** categories are a fixed list shared by the CMS select, the filter UI, and badge colours. Update all three consistently: the `category` options in `public/admin/config.yml`, `publicationCategories` in `src/data/lecturerData.js`, and the badge styles in `src/components/Publications.jsx` (plus the `categoryStyles` fallback if you introduce a category without a colour).

**Search & sorting:** search covers title, authors, venue, abstract, category, year, and keywords. Sorting is by year (newest or oldest first), with alphabetical id order as the tie-breaker.

---

## CV, Photos & SEO

### Academic CV

The Download CV buttons (navbar, hero, mobile menu) use the CMS fields **Site Settings & SEO → Identity, Contact & Images → CV PDF file** and **CV download filename**.

1. In the CMS, open **Site Settings & SEO → Identity, Contact & Images**.
2. Under **CV PDF file**, upload your real PDF (stored in `public/uploads/`).
3. Set **CV download filename**, e.g. `Full-Name-Academic-CV.pdf` — this is the filename visitors receive (the badge text in the UI stays “Download CV”).
4. Save, then test the download from the hero/navbar and the mobile menu.

`public/uploads/full-name-academic-cv.pdf` is a clearly watermarked placeholder. `npm run generate:cv` rewrites that exact file — **do not run it after uploading your real CV** unless you want the placeholder back. Uploading a CV under a new filename via the CMS leaves the old placeholder file in place; delete it manually if you want to keep the repo tidy.

### Portrait, About visual and event images

- **Hero portrait:** upload under **Site Settings & SEO → Identity, Contact & Images → Hero portrait**, write meaningful **Hero portrait alt text**, then switch **Portrait is still a placeholder** off so the hero shows the real “Portrait” badge instead of the placeholder label. Recommended crop: portrait ~4:5 (e.g. 800×1000 px, optimised JPG/PNG/WebP). The bundled placeholder is `public/uploads/profile-placeholder.svg`.
- **About visual:** same panel — **About visual** + **About visual alt text**. The existing `about-academic-visual.svg` is an original illustration, not a photo; replace it when you have a real image.
- **Conference card images (optional):** in **Conferences & Activities → Events**, upload/choose **Card image** and fill **Card image alt text** (required whenever an image is set — it falls back to the title if left empty). Leave the image empty to keep the navy icon panel using the event's **Fallback icon**. Existing event SVGs live in `public/uploads/event-lecture.svg` and `event-colloquium.svg`.
- Alt text is required in spirit for every image you add: describe what the image shows for screen-reader users.
- Uploads are committed to `public/uploads/` and referenced as `/uploads/<file>`. Keep filenames URL-safe (lowercase, hyphens) if you upload manually.

### SEO & social sharing

Open **Site Settings & SEO → SEO & Social Sharing**. `scripts/vite-plugin-seo.mjs` injects these values into the page `<head>` at dev and build time — no HTML editing needed:

| Field | Output | Notes |
| --- | --- | --- |
| `title` | `<title>`, `og:title` fallback, `twitter:title` fallback | Roughly 50–60 characters works best. |
| `description` | meta description + social description fallback | Roughly 150–160 characters works best. |
| `author` | `<meta name="author">` | Usually your full name. |
| `siteName` | `og:site_name` | |
| `ogTitle`, `ogDescription` | `og:title`, `og:description` | Fall back to `title` / `description` when empty. |
| `ogImage`, `ogImageAlt` | `og:image`, `og:image:alt` | Default `/images/og-image.png` (bundled 1200×630). `og:image:width`/`height` (1200×630) are emitted only while the bundled OG image is used, so custom uploads are not described wrongly. |
| `twitterTitle`, `twitterDescription`, `twitterImage` | `twitter:title`, `twitter:description`, `twitter:image` | Title/description fall back to `title` / `description`; image falls back to `ogImage`. |
| `themeColor` | `<meta name="theme-color">` | Six-digit hex colour, default `#142B4A`. |
| `siteUrl` | canonical link, `og:url`, absolute image URLs | Optional. Enter your real production URL (e.g. `https://your-domain.vercel.app`) once live. When empty, canonical/`og:url` are omitted and image URLs stay relative. |

Other SEO/static assets that are **not** CMS-managed:

- **Favicons and the bundled OG image** live in `public/` and are regenerated with `scripts/generate-brand-assets.ps1` (see [Brand assets](#brand-assets-icons--og-image)). Update `public/favicon.svg` initials by hand when your monogram changes.
- **`public/robots.txt`** allows the site and disallows `/admin/` and `/api/`; `/admin/` also carries a `noindex, nofollow` meta tag, and Vercel adds `X-Robots-Tag: noindex, nofollow` plus `Cache-Control: no-store` to `/admin/*` and `/api/*`.
- **Injected by the plugin (always):** `<meta name="robots" content="index, follow">`, `og:type=website`, `og:locale=en_US`, and `twitter:card=summary_large_image`.

---

## Contact Form Setup

Validation (name ≥ 2 characters, valid email, subject ≥ 3 characters, message ≥ 20 characters) works out of the box. Message delivery depends on configuration:

### Option A — No backend (default)

If `VITE_CONTACT_FORM_ENDPOINT` is empty, submitting a valid form opens the visitor's email app with a pre-filled `mailto:` message and tells the visitor that's what happened. Nothing is sent or stored by the site. A direct email link is always shown next to the form.

### Option B — Form endpoint (recommended for production)

1. Create a form endpoint with a service such as Formspree, Getform, Basin, or your own API.
2. Copy `.env.example` to `.env.local` and set:
   ```env
   VITE_CONTACT_FORM_ENDPOINT=https://formspree.io/f/your-form-id
   ```
   (`.env.local` is git-ignored. Restart the dev server after changing it; on Vercel add the variable in Project Settings → Environment Variables and redeploy.)
3. The form POSTs JSON `{ name, email, subject, message }` with `Accept: application/json`. Network failures and non-OK responses show an inline error with a direct email fallback. On success, the form clears and confirms the message was sent; the helper text switches to “Your details are used only to respond to your enquiry.”

To use a different payload format or provider, edit `src/services/contactService.js` — the component only calls `sendContactMessage()`.

---

## CMS Setup (Email + Password Login + Vercel)

The repository already contains the login page, the `/api/login` Function, and the CMS configuration. Complete these one-time steps to enable editing on your live domain.

### 1. Deploy the project on Vercel

1. Push this repository to GitHub and import it in Vercel (**Add New → Project**). `vercel.json` pins the framework preset to Vite, the build command to `npm run build`, and the output directory to `dist`.
2. Vercel auto-detects `api/login.js` as a Node.js Function at `/api/login` — no extra configuration is required.
3. If you forked or renamed the repository, update `backend.repo` (and `backend.branch` if different) in `public/admin/config.yml` to `owner/repository` before continuing, and scope the token in the next step to that repository.
4. Deploy once so you have your production URL (e.g. `https://your-project.vercel.app`, or a custom domain).

### 2. Create a fine-grained GitHub token

Create a **fine-grained personal access token** at **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**:

| Field | Value |
| --- | --- |
| Token name | Anything descriptive, e.g. `Academic Portfolio CMS` |
| Expiration | Choose an expiry (e.g. 90 days or a year) and plan to rotate the token before it lapses. |
| Resource owner | Your GitHub account (or the organisation that owns the repo). |
| Repository access | **Only select repositories** → `bigphysiology-coder/simple-website` (or your fork). |
| Repository permissions | **Contents: Read and write** (to commit content and uploads) and **Metadata: Read-only** (mandatory). No other permissions are needed. |

Generate the token and copy it once (GitHub shows it only at creation). This is `GITHUB_CMS_TOKEN`. If the token is ever exposed, revoke it on GitHub, create a replacement, update the environment variable, and redeploy.

### 3. Choose the admin email and password hash

1. Generate the scrypt hash locally (the plain password is never stored in the environment):

   ```bash
   npm run hash-password
   ```

   Type the password twice at the hidden prompt (12–256 characters after Unicode NFKC normalization; a multi-word passphrase works well). You can also pipe it on stdin (`printf '%s' 'passphrase' | npm run hash-password`) or pass it as a single quoted argument (visible in shell history). Only the line `ADMIN_PASSWORD_HASH=scrypt:...` is printed.
2. Keep that output private; the hash is salted and slow to crack, but treat it like a credential anyway.
3. To change the password later, generate a new hash, update `ADMIN_PASSWORD_HASH`, and redeploy. Existing browser sessions keep working until their cached token is cleared (visit `/admin/?login` on each browser) because the password is only checked at sign-in.

### 4. Add Vercel environment variables

In **Vercel → Project → Settings → Environment Variables**, add (Production, and Preview if you want CMS editing on preview deployments):

| Variable | Required | Purpose |
| --- | --- | --- |
| `ADMIN_EMAIL` | Yes | The single email address allowed to sign in (case-insensitive). |
| `ADMIN_PASSWORD_HASH` | Yes | Output of `npm run hash-password`, the full `scrypt:N:r:p:salt:hash` string. **Server-only — never prefix with `VITE_`.** |
| `GITHUB_CMS_TOKEN` | Yes | The fine-grained PAT from step 2. **Server-only — never prefix with `VITE_`.** |
| `VITE_CONTACT_FORM_ENDPOINT` | Optional | Contact form POST endpoint (see [Contact Form Setup](#contact-form-setup)). |

**Redeploy after changing environment variables** (Vercel → Deployments → ⋯ → Redeploy); Vercel does not apply new environment variables to existing deployments.

### 5. Sign in and edit

1. Visit `https://<your-production-domain>/admin/` (redirected from `/admin`).
2. Enter the `ADMIN_EMAIL` address and the password. Click **Sign in**.
3. The server verifies the password, checks `GITHUB_CMS_TOKEN` against GitHub, and returns the token to the page; the page then loads Sveltia CMS and opens the dashboard. The first visit takes a few seconds while the pinned script loads.
4. Edit content, upload media, and save. Each save commits to `main`; Vercel rebuilds and publishes the update.
5. To sign out later, visit `/admin/?login`. Reloading `/admin/` in the same browser normally resumes the dashboard without asking for the password, because the token is cached in that browser's `localStorage` (see [Security notes](#security-notes)).

If the page reports that sign-in is not configured, a server variable is missing or `ADMIN_PASSWORD_HASH` is malformed; if it reports that the GitHub token was rejected, replace `GITHUB_CMS_TOKEN`; if it reports that GitHub could not be reached, retry shortly.

### Security notes

- **No developer application or client secret.** No GitHub App, client ID, client secret, callback URL, or allowed-domains list is configured. The only secrets are `ADMIN_PASSWORD_HASH` and `GITHUB_CMS_TOKEN`, read server-side from `process.env` in `api/login.js` (no `VITE_` prefix, never bundled into client JS). The `/api/login` response never includes the token on failure, and nothing logs request bodies or secrets.
- **Password verification.** Passwords are hashed with Node's built-in `scrypt` (`N=16384, r=8, p=1`, 64-byte key, 16-byte random salt, NFKC normalization) via `npm run hash-password`. Comparisons use `timingSafeEqual`; unknown emails still trigger a dummy scrypt run, and all credential failures return the same generic `401 invalid_credentials` message.
- **Rate limiting is best-effort, per instance.** Five failed sign-ins per client IP are allowed per 15 minutes, then the endpoint returns `429` with `Retry-After`. The counter lives in memory in each warm Vercel Function instance (and in the dev/preview server), so it is **not** a durable or global lock: cold starts clear it, and requests spread across instances or spoofed client IPs (where a proxy does not overwrite `X-Forwarded-For`) get separate buckets. Use a strong, unique admin password and rotate the PAT on a schedule; for durable limits or multi-user accounts, see the note below.
- **Origin check instead of CORS.** `POST /api/login` requires `application/json` and, when the browser sends an `Origin` header, requires it to match the request host. No `Access-Control-Allow-*` headers are sent, so other websites cannot read responses. This is CSRF hygiene, not authentication; non-browser clients without `Origin` still need the password.
- **The PAT lives in the browser after sign-in.** Sveltia CMS keeps its session in `localStorage['sveltia-cms.user']`, so once you sign in, `GITHUB_CMS_TOKEN` is stored there (along with the GitHub profile Sveltia caches) until you sign out via `/admin/?login` or clear site data. Anyone with access to that browser profile, or any script that manages to run on the site's origin (XSS), could read it. Mitigations: scope the token to **only this repository** with **Contents: Read and write** + **Metadata: Read-only**, set an expiry, never reuse a broad `repo`-scoped classic token, avoid signing in on shared computers, and revoke/rotate the PAT immediately if you suspect exposure. Signing out removes the local copy but does not revoke the token server-side. Sveltia preference keys (e.g. `sveltia-cms.prefs`, `sveltia-cms.locale`) may also remain in `localStorage` after sign-out; they are harmless UI settings.
- **Commits are authored by the PAT owner.** Every save made through the CMS appears under the GitHub account that created `GITHUB_CMS_TOKEN`, regardless of which email signed in.
- **Search-engine hygiene.** `robots.txt` disallows `/admin/` and `/api/`; the admin HTML has a `noindex, nofollow` meta tag and is served with `Cache-Control: no-store` + `X-Robots-Tag: noindex, nofollow`; `vercel.json` adds the same headers to `/admin/*` and `/api/*`. API responses use `Cache-Control: no-store, max-age=0`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: no-referrer`.
- **Run the checks** after modifying login code: `npm run test:auth` (21 checks covering scrypt hashing and verification edge cases, NFKC normalization, email normalization, timing-safe compare, hash parser limits, client IP resolution, origin check, rate-limiter window/reset/IP isolation, JSON body parsing and size cap, GitHub token verification, all `routeLogin` guards and responses, the Vercel handler, and the hash CLI).
- **Multi-user alternative (not included):** this setup is a single shared admin login. If you later need per-editor GitHub identities, durable rate limiting, or fine-grained roles, the official [Sveltia CMS Additions](https://github.com/sveltia/sveltia-cms-auth) worker (Cloudflare Workers + Durable Objects) is the maintained multi-user path; it is intentionally outside this zero-dependency Vercel setup.

---

## Brand Assets, Icons & OG Image

- Colours and fonts are defined in `src/index.css` (Tailwind v4 `@theme`) and loaded via the Google Fonts link in `index.html`.
- **Monogram marks and OG image** (Windows, uses `System.Drawing`): edit the name/initials/strings inside `scripts/generate-brand-assets.ps1`, then run:
  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts/generate-brand-assets.ps1
  ```
  This writes `public/apple-touch-icon.png`, `public/images/og-image.png`, and a 64×64 `public/favicon-64.png`. Wrap that PNG into `public/favicon.ico` and remove the temporary PNG with this one-liner (run from the project root):
  ```bash
  node -e "const fs=require('fs');const png=fs.readFileSync('public/favicon-64.png');const h=Buffer.alloc(22);h.writeUInt16LE(1,2);h.writeUInt16LE(1,4);h[6]=64;h[7]=64;h.writeUInt16LE(1,10);h.writeUInt16LE(32,12);h.writeUInt32LE(png.length,14);h.writeUInt32LE(22,18);fs.writeFileSync('public/favicon.ico',Buffer.concat([h,png]));fs.unlinkSync('public/favicon-64.png');"
  ```
  (Or replace `public/favicon.ico` with your own icon and delete `favicon-64.png`.)
- Update the initials/monogram inside `public/favicon.svg` by hand to match `site.initials` in the CMS.
- Custom OG image uploads can be made in **Site Settings & SEO → SEO & Social Sharing** (`ogImage` / `twitterImage`); the 1200×630 dimension tags are only emitted for the bundled `/images/og-image.png`.

---

## Deployment

The primary deployment target is **Vercel**, because the CMS login endpoint (`/api/login`) runs there as a Vercel Function.

**Build locally to verify:**

```bash
npm run test:auth
npm run build
npm run preview
```

The output is in `dist/`; `public/admin/`, `public/uploads/`, `favicon*`, `robots.txt`, and `images/` are copied into it. `npm run preview` also serves `/admin/` and `/api/login` (using `.env.local`), so you can test the real login page against the production build locally.

### Vercel

- Framework preset: **Vite** (already set in `vercel.json`), build `npm run build`, output `dist`.
- Functions: `api/login.js` is auto-detected as `/api/login`.
- Environment variables: `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `GITHUB_CMS_TOKEN`, optional `VITE_CONTACT_FORM_ENDPOINT` (see [CMS setup](#cms-setup-email--password-login--vercel) and [Contact Form Setup](#contact-form-setup)). Redeploy after adding or changing them.
- `vercel.json` handles `/admin` → `/admin/` and `noindex` / `no-store` headers for `/admin/*` and `/api/*`.

### Other static hosts

The portfolio page itself is static and can be served by any static host, but **the email + password login will not work** without an endpoint at `/api/login` backed by `lib/admin-auth.js` (Vercel or another Node server). On a static-only host, signing in at `/admin/` shows “The sign-in service is not available here…”. Local repository editing (`npm run dev`) still works for authors.

### GitHub Pages / sub-path hosting

Because the project references files from the site root (`/uploads/…`, `/images/…`, `/admin/…`, favicon links, and the injected canonical/social URLs), deploying under a repository sub-path (e.g. `https://user.github.io/repo/`) requires setting `base: '/repo/'` in `vite.config.js` **and** updating those absolute paths, plus a separate home for the `/api/login` function. A root domain (Vercel, or a university subdomain) is the simplest route.

### Before you publish — checklist

- [ ] Edit **Site Settings & SEO** so `name`, `initials`, `academicTitle`, `department`, `university`, `location`, `email`, `phone`, `address`, navigation and footer links are real.
- [ ] Replace every `[...]` placeholder across **Home**, **Teaching**, **Research**, **Experience**, **Qualifications**, **Achievements**, **Conferences & Activities**, **Academic Profiles**, **Contact**, and the **Publications** section copy.
- [ ] Delete or replace all six sample publications (`isSample`) and add your verified works in **Publications**.
- [ ] Upload your real CV (and set the download filename) in **Site Settings & SEO**; if you ever run `npm run generate:cv`, re-upload the real CV afterwards.
- [ ] Upload a real portrait and About visual with alt text, and turn **Portrait is still a placeholder** off.
- [ ] Add real profile URLs in **Academic Profiles** (or keep the honest empty state).
- [ ] Configure `VITE_CONTACT_FORM_ENDPOINT`, or keep the honest mailto fallback.
- [ ] Review **SEO & Social Sharing** (title, description, share image) and set **Production site URL** once your domain is final.
- [ ] Regenerate brand assets (`og-image.png`, favicons) and `favicon.svg` with your initials if needed.
- [ ] Create the fine-grained GitHub PAT (this repo only, Contents R/W + Metadata Read-only, with expiry), run `npm run hash-password`, add `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `GITHUB_CMS_TOKEN` in Vercel, and redeploy.
- [ ] Run `npm run test:auth` and `npm run build`; click through navigation, CV download, publications search/filter/sort/empty state, profile links, contact form, and `/admin/` sign-in (including one real content save and `/admin/?login` sign-out) on desktop and mobile.

---

## Troubleshooting

### CMS & admin

| Symptom | Likely cause & fix |
| --- | --- |
| **“Admin sign-in is not configured on the server yet…”** | `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, or `GITHUB_CMS_TOKEN` is missing/empty in that environment, or `ADMIN_PASSWORD_HASH` is not a valid `scrypt:N:r:p:salt:hash` string. Add all three (and use only the value printed by `npm run hash-password`), then redeploy (Vercel) or restart `npm run dev` / `npm run preview` (locally, `.env.local`). |
| **“The GitHub token saved on the server was rejected…”** (`503 token_invalid`) | GitHub answered `401`/`403` for `GITHUB_CMS_TOKEN` on `GET /user`. The token is expired, revoked, mistyped, or lacks access. Create a fine-grained PAT for this repository with **Contents: Read and write** + **Metadata: Read-only**, update `GITHUB_CMS_TOKEN`, and redeploy. |
| **“GitHub could not be reached to verify the server token…”** (`502 token_check_failed`) | GitHub's API was unreachable or returned an unexpected status from the server. Wait and retry; if it persists, check GitHub status and that the deployment can make outbound HTTPS requests. |
| **“That email or password is not correct…”** (`401 invalid_credentials`) | Either `ADMIN_EMAIL` or the password does not match. Emails are case-insensitive. Regenerate the hash with `npm run hash-password` if the password was forgotten, update `ADMIN_PASSWORD_HASH`, and redeploy. After 5 failures from one IP, wait for the cooldown. |
| **“Too many failed sign-in attempts. Try again in …”** (`429 too_many_attempts`) | Five failed password attempts from this client IP were recorded in the current 15-minute window. Wait for the time shown, or restart the local dev/preview server to reset its in-memory limiter. Deployments on Vercel may reset sooner if the Function instance recycles. |
| **“The sign-in request was blocked because it did not come from this site…”** (`403 forbidden_origin`) | The browser sent an `Origin` that does not match the host the API saw (for example the site was opened through a proxy or alternate hostname that rewrites `Host`, or `www.` vs apex mismatch). Open `/admin/` from the same canonical hostname the API is served on and reload. |
| **“The sign-in service is not available here…”** (`/api/login` 404) | The page is being served by a static-only host or plain `vite preview` without the Function/plugin. Deploy on Vercel so `api/login.js` runs, use `npm run dev` / `npm run preview` (which mount the local plugin), or run `npx vercel dev`. |
| **“The sign-in request could not be read…”** (`400`, `415`, `405`) | An unusual client or proxy altered the request. Reload `/admin/` and try again from a normal browser; the endpoint only accepts `POST` with `Content-Type: application/json`. |
| **“Your browser blocked local storage, so the dashboard cannot keep you signed in…”** | The browser blocks `localStorage` (strict privacy mode, blocked site data, or a full quota). Allow site data for the admin origin and try again. |
| **“Your saved dashboard session is no longer valid. Sign in again to continue.”** | A cached profile existed but GitHub rejected the stored token while reloading. Sign in again; if it repeats, `GITHUB_CMS_TOKEN` has expired or been revoked (replace it in the environment and redeploy). |
| **“The dashboard session has ended. Sign in again to continue.”** | You signed out from Sveltia's own menu. Sign in again. |
| **“The dashboard could not finish signing in. Please try again.”** | The freshly seeded token was rejected by GitHub, or Sveltia dropped back to its own sign-in screen. Retry; if it persists check `GITHUB_CMS_TOKEN` and its repository permissions. |
| **“The dashboard did not finish signing in. Check your connection and try again.”** | GitHub did not answer the token check within ~20 seconds of the script loading (slow network, blocked `api.github.com`). Check connectivity or a content blocker and sign in again. |
| **“The dashboard could not start”** overlay | The pinned Sveltia script could not be fetched from `unpkg.com`, or `CMS.init()` threw. Check your internet connection/firewall/content blocker, allowlist `unpkg.com`, then click **Return to sign in** and try again. |
| **Config error screen on `/admin/` after editing `config.yml`** | YAML is indentation-sensitive. Check colons, quotes, list indentation, and that anchors (`&iconOptions`, `&sectionOptions`) are defined before their `*` references. Revert the last change and re-save. |
| **Local repository button missing or disabled** | Local editing is offered only when the site is opened on `localhost`/`127.0.0.1`/`::1`. Use `npm run dev` (not a LAN IP or a deployed URL) in Chrome or Edge. In Brave, enable the File System Access API flag first; Firefox and Safari are unsupported. |
| **Local mode keeps reopening the dashboard even after `/admin/?login`** | `/admin/?login` clears the `ap-admin-local-mode` session flag and cached profile. Make sure the URL really contains `?login` and that the page loaded from the dev server (the flag is stored in `sessionStorage` for that tab). |
| **Sign-in seems to “stick” on a shared computer** | The PAT is cached in the browser's `localStorage` by design so reloads resume the dashboard. Always end sessions with `/admin/?login` (or Sveltia's sign-out) and close the tab. |
| **Saved changes do not appear on the live site** | Saving commits to `main` on GitHub, then Vercel rebuilds. Check the Vercel deployment logs and the latest commits on GitHub; confirm `backend.repo`/`branch` and the PAT's repository match (especially after forking). |
| **Uploaded image/PDF is 404 on the site** | Uploads must be stored in `public/uploads/` and referenced as `/uploads/<file>` (`media_folder: public/uploads`, `public_folder: /uploads`). Check the file was committed and the path starts with `/uploads/`. |
| **Icons in cards fall back to a book** | The stored icon name is not in `src/components/ui/Icon.jsx` `iconMap`. Pick an icon from the CMS dropdown or register the new icon and add it to `&iconOptions` in `config.yml`. |
| **Portrait still shows a “Placeholder” badge after upload** | Turn off **Portrait is still a placeholder** in Site Settings & SEO and save. |

### Site & build

| Symptom | Likely cause & fix |
| --- | --- |
| **Placeholder CV came back after running `npm run generate:cv`** | That script overwrites `public/uploads/full-name-academic-cv.pdf`. Re-upload your real CV in the CMS (or restore the file from Git history). Do not run `generate:cv` after adding a real CV. |
| **SEO tags look outdated** | The tags are injected from `content/site.json` at dev/build time. Save the SEO fields in the CMS (or edit the JSON) and reload/rebuild. Set `siteUrl` to get canonical, `og:url`, and absolute image URLs. |
| **Contact form says it opened email instead of sending** | `VITE_CONTACT_FORM_ENDPOINT` is empty. Set it in `.env.local` / Vercel and restart or redeploy. |
| **`npm run build` fails on Windows with EPERM/EBUSY** | A preview server or PDF viewer may be holding files in `dist/`. Stop the process, or build to a fresh output directory (`npx vite build --outDir dist-verify`) and replace `dist/` afterwards. |

---

## Notes on Content Integrity

- No credentials, publications, awards, or links were invented: every factual field is bracketed placeholder text, a sample entry, or an empty URL.
- Sample publications stay visibly flagged (`isSample: true` → “Sample placeholder” badge + notice banner) until you replace or delete them; the CMS hint on the **Mark as sample placeholder** field warns never to flag real publications.
- External links are rendered only from configured URLs (CMS fields); there are no `href="#"` or dead buttons.
- Placeholder illustrations are original local SVGs (portrait, academic workspace, lecture theatre, colloquium), so nothing depends on third-party stock images.
- The contact form never claims a message was sent unless a configured endpoint accepted it; otherwise it opens the visitor's email app and says so.
