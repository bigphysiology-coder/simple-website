# Academic Portfolio Website

A responsive single-page portfolio for a university lecturer, built with **React + Vite**, **Tailwind CSS v4**, and **Lucide React** — with a built-in **Sveltia CMS** dashboard at `/admin/` so every section, publication, CV, image, link, and SEO tag can be edited from the browser. Content is stored as JSON in Git and deployed on **Vercel**, which also hosts the small GitHub OAuth functions the CMS needs.

> **Important — placeholder content**
> No real lecturer details were supplied, so every factual item is an editable placeholder. Placeholder copy uses `Full Name`, `FN`, `full.name@university.example`, and bracketed tokens such as `[University Name]`. The six sample publications are flagged `isSample: true` in `content/publications/` and shown with a visible “Sample placeholder” badge and notice banner. The bundled CV PDF is watermarked **“PLACEHOLDER DOCUMENT — NOT A REAL CURRICULUM VITAE”**. Replace everything before publishing.

---

## Features

- **13-section single-page site**: Navbar, Hero, About, Teaching, Research, Publications, Experience, Qualifications, Achievements, Conferences & Activities, Professional Profiles, Contact, Footer.
- **Sveltia CMS dashboard at `/admin/`**: edit every section, upload media, download/replace the CV, and manage SEO metadata. No React changes or rebuilds needed for content edits.
- **Git-based content**: page copy lives in `content/*.json`, one file per publication in `content/publications/`, and uploads in `public/uploads/`. Every CMS save commits to GitHub, which triggers a Vercel redeploy.
- **Publications tools**: live search (title, authors, venue, abstract, keywords, year), category filters with counts, year sorting (newest/oldest), result summary, empty state, and reset.
- **Working CV download** with a sensible filename, managed from the CMS.
- **Professional profiles** render only when a real URL is entered; otherwise an honest empty state is shown.
- **Contact form** with inline validation, accessible error messaging, loading/success/error states, and a delivery adapter (`src/services/contactService.js`) that either POSTs JSON to a configured endpoint or opens the visitor's email app with the message pre-filled — it never pretends a message was sent.
- **SEO managed in the CMS**: a Vite plugin injects `<title>`, description, Open Graph, and Twitter/X tags into `index.html` at dev and build time from `content/site.json`.
- **Accessible**: semantic landmarks, one `h1`, skip link, visible focus styles, labelled controls, `aria-current`/`aria-expanded`/`aria-live`, verified colour contrast, reduced-motion support.
- **Fast and lightweight**: no router, no animation libraries, no icon bloat beyond tree-shaken Lucide icons; local SVG artwork; lazy-loaded below-the-fold images; the CMS script is loaded only on `/admin/`.

---

## Tech Stack

| Purpose | Tool |
| --- | --- |
| UI | React 19 |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | Lucide React |
| CMS | Sveltia CMS 5.10.0 — pinned CDN script, loaded only on `/admin/` (no npm dependency) |
| CMS backend | GitHub REST API via OAuth 2.0 Authorization Code flow |
| Server functions | Vercel Node.js Functions (`api/auth.js`, `api/callback.js`), zero extra dependencies |
| Fonts | Google Fonts — Playfair Display (headings) & Inter (body) |

No React Router is used: the site is a single page with in-page anchors, and `/admin/` is a separate static HTML page.

---

## Getting Started

### Prerequisites

- **Node.js 20.19+ or 22.12+** (developed on Node 24) and npm.
- A Chromium browser (Chrome or Edge) for local CMS editing without signing in.
- Optional: a free [Vercel](https://vercel.com) account + [GitHub OAuth App](https://github.com/settings/developers) for production CMS sign-in.

### Install and run

```bash
npm install
npm run dev
```

- Site: `http://localhost:5173`
- CMS: `http://localhost:5173/admin/` (see [Editing content](#editing-content))

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server (site + `/admin/` + local repository editing). |
| `npm run build` | Create the production build in `dist/`. |
| `npm run preview` | Serve the production build locally for a final check. |
| `npm run generate:cv` | Regenerate the clearly-marked placeholder CV PDF at `public/uploads/full-name-academic-cv.pdf`. **Overwrites any CV at that path.** |
| `npm run test:cms` | Run zero-dependency checks for the GitHub OAuth functions. |

---

## Project Structure

```text
.
├── api/
│   ├── auth.js                 # Vercel Function: /api/auth — start OAuth (GET), token refresh (POST), CORS preflight (OPTIONS)
│   └── callback.js             # Vercel Function: /api/callback — GitHub redirect target (GET)
├── lib/
│   └── github-oauth.js         # Shared OAuth helpers + popup HTML + routing (tested by scripts/test-cms-oauth.mjs)
├── content/                    # CMS-managed JSON — the site's single source of truth
│   ├── site.json               # Identity, contact, CV, images, navigation, footer links, SEO
│   ├── home.json               # Hero + About sections
│   ├── teaching.json  research.json  publications.json  experience.json
│   ├── qualifications.json  achievements.json  conferences.json
│   ├── academic-profiles.json  contact.json
│   └── publications/           # One JSON file per publication; filename = entry id/slug
├── public/
│   ├── admin/
│   │   ├── index.html          # CMS shell: manual init, backend base_url, loading overlay + error fallback
│   │   └── config.yml          # Sveltia CMS configuration (backend, collection + 11 singletons)
│   ├── uploads/                # CMS media uploads + placeholder portrait, visuals, events and CV
│   ├── images/og-image.png     # Bundled social share preview (1200×630) + brand assets
│   ├── favicon.ico / favicon.svg / apple-touch-icon.png
│   └── robots.txt              # Disallows /admin/ and /api/
├── scripts/
│   ├── vite-plugin-seo.mjs     # Injects SEO/OG/Twitter meta from content/site.json at dev + build time
│   ├── generate-placeholder-cv.mjs
│   ├── generate-brand-assets.ps1   # Regenerates monogram icons + OG image (Windows)
│   └── test-cms-oauth.mjs      # OAuth unit/route tests (npm run test:cms)
├── src/
│   ├── components/             # Navbar, Hero, About, Teaching, Research, Publications, Experience, Qualifications,
│   │   │                       # Achievements, Conferences, AcademicProfiles, Contact, Footer, ui/
│   ├── data/lecturerData.js    # Read-only loader that imports content JSON and builds the site data object
│   ├── hooks/useActiveSection.js
│   ├── pages/Home.jsx
│   ├── services/contactService.js
│   └── App.jsx  main.jsx  index.css
├── .env.example                # Documents contact endpoint + server-only OAuth variables
├── vercel.json                 # Framework/build settings, /admin redirect, noindex + no-store headers
├── vite.config.js
└── index.html                  # HTML shell (SEO tags are injected by the plugin), fonts, favicons
```

---

## CMS Architecture

```text
 Browser (/admin/)                         Vercel project                          GitHub
┌──────────────────────┐   popup   ┌─────────────────────────────┐   HTTPS   ┌──────────────────┐
│ Sveltia CMS 5.10.0   │ ────────▶ │ /api/auth  (GET)            │ ────────▶ │ github.com/login │
│ (pinned CDN script)  │           │  sets HttpOnly CSRF cookie  │           │ /oauth/authorize │
│                      │           │  redirects to GitHub        │           └────────┬─────────┘
│ reads /admin/        │           ├─────────────────────────────┤                    │ redirect
│ config.yml           │ ◀──────── │ /api/callback (GET)         │ ◀──────────────────┘ ?code&state
│                      │  popup    │  checks state vs cookie     │
│                      │  message  │  exchanges code → token     │ ────────▶ api.github.com
│                      │           │  (client secret server-side)│
│                      │           ├─────────────────────────────┤
│                      │  fetch    │ /api/auth (POST)            │           ┌──────────────────┐
│                      │ ────────▶ │  refresh token (CORS-checked)│ ────────▶ │ GitHub REST API  │
└──────────────────────┘           └─────────────────────────────┘  commits  │ (repo contents)  │
                                                                              └────────┬─────────┘
                                                                                       │ push to main
                                                                              ┌────────▼─────────┐
                                                                              │ Vercel redeploy  │
                                                                              │ (npm run build)  │
                                                                              └──────────────────┘
```

- **`public/admin/index.html`** sets `window.CMS_MANUAL_INIT = true`, loads Sveltia CMS 5.10.0 from a pinned unpkg URL, and calls `CMS.init({ config: { backend: { base_url: location.origin + '/api', auth_endpoint: 'auth' } } })`. Building `base_url` from the current origin means the same `config.yml` works on production, preview, and local domains without edits. A styled loading overlay is shown until the CMS mounts, with an error fallback if the CDN script fails.
- **`public/admin/config.yml`** defines the GitHub backend (`repo: bigphysiology-coder/simple-website`, `branch: main`, `auth_endpoint: auth`, `auth_scope: public_repo`), the media folders (`media_folder: public/uploads`, `public_folder: /uploads`), one `publications` collection, and 11 singletons:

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

- **`src/data/lecturerData.js`** is a thin loader: it imports the section JSON files and globs `content/publications/*.json`, deriving each publication's `id` from its filename and sorting newest year first (alphabetical by id on ties). Components read the same `lecturerData` shape as before — **do not edit it for content changes; edit through the CMS.**
- **SEO plugin** — `scripts/vite-plugin-seo.mjs` runs on `transformIndexHtml` in dev and build, reading `content/site.json` → `seo` fresh each time (so even `npm run dev` reflects CMS SEO edits on reload). It emits title, description, author, robots, theme-color, Open Graph, Twitter/X, and optionally canonical / `og:url` / absolute image URLs when `siteUrl` is a valid `http(s)` URL. `og:image:width`/`height` (1200×630) are emitted only for the bundled `/images/og-image.png`. `ogTitle`/`ogDescription`/`twitterTitle`/`twitterDescription` fall back to `title`/`description` when empty. **No SEO tags are hard-coded in `index.html`.**
- **OAuth functions** — `api/auth.js` and `api/callback.js` are thin Vercel handlers that delegate to `lib/github-oauth.js`. The protocol mirrors the official `sveltia/sveltia-cms-auth` worker so Sveltia CMS accepts the popup messages unchanged (`authorizing:github` → `authorization:github:success|error:{json}`). See [CMS setup](#cms-setup-production-github-oauth--vercel) and [Security notes](#security-notes).
- **`vercel.json`** sets the Vite framework preset, build command/output, a permanent redirect `/admin` → `/admin/`, and `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store` for `/admin/*` and `/api/*`. Vercel auto-detects the `api/` directory as Node.js Functions.

---

## Editing Content

### Option A — Local repository mode (no sign-in, recommended while drafting)

1. Start the dev server: `npm run dev`.
2. Open **`http://localhost:5173/admin/`** in **Chrome or Edge**. (Firefox/Safari lack the File System Access API; Brave requires enabling it first — Sveltia shows a link to the instructions.)
3. On the sign-in screen, click **Work with Local Repository**.
4. When the browser asks for permission, select the **root folder of this repository** (the folder containing `package.json`, `content/`, `public/`). The description under the button names the repository it expects (`simple-website`).
5. Edit content as normal and press **Save**. Files are written **directly into your working tree** (`content/**.json` and `public/uploads/`). Local Git committing is off by default; review with `git status` / `git diff`, then commit and push yourself. (An optional experimental *Local Git Commits* switch lives in the CMS settings if you want it to commit instead.)
6. With the site open at `http://localhost:5173`, Vite picks up the saved JSON/uploads immediately (reload the page if needed).

> Local repository mode is offered automatically on `localhost`/`127.0.0.1`; Sveltia ignores the old Decap `local_backend` option — do not add it. It works only with `npm run dev`: Vite serves the static files but does not run the Vercel Functions, so **Sign in with GitHub** needs `vercel dev` (see below).

### Option B — Sign in with GitHub

- **In production / preview:** open `https://<your-domain>/admin/` and click **Sign in with GitHub**. This requires the one-time [CMS setup](#cms-setup-production-github-oauth--vercel) below.
- **Locally with OAuth:** use the Vercel CLI so `/api/*` functions run alongside the site:

  ```bash
  npx vercel dev
  ```

  Link the project the first time, copy `.env.example` → `.env.local` and fill in `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` (create a separate GitHub OAuth App for local use with callback URL `http://localhost:3000/api/callback`, or temporarily point your dev app at it), then open `http://localhost:3000/admin/` and choose **Sign in with GitHub**. `vercel dev` serves the Vite app and the Functions on the same origin.

### How saving works

- The CMS commits directly to the configured branch (`main`) through the GitHub API using the signed-in user's OAuth token — there is no editorial workflow or staging step. Each save (and each media upload) is a commit; Vercel rebuilds and deploys automatically. Allow a minute or two for the live site to update.
- A CMS sign-in only works for GitHub accounts with write access to `bigphysiology-coder/simple-website` (or the repository you configure).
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

## CMS Setup (production GitHub OAuth + Vercel)

The repository already contains everything needed to run on Vercel. Complete these one-time steps to enable **Sign in with GitHub** on your live domain.

### 1. Deploy the project on Vercel

1. Push this repository to GitHub and import it in Vercel (**Add New → Project**). `vercel.json` pins the framework preset to Vite, the build command to `npm run build`, and the output directory to `dist`.
2. Vercel auto-detects `api/auth.js` and `api/callback.js` as Node.js Functions at `/api/auth` and `/api/callback` — no extra configuration is required.
3. If you forked or renamed the repository, update `backend.repo` (and `backend.branch` if different) in `public/admin/config.yml` to `owner/repository` before continuing.
4. Deploy once so you have your production URL (e.g. `https://your-project.vercel.app`, or a custom domain).

### 2. Create a GitHub OAuth App

Go to **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App**:

| Field | Value |
| --- | --- |
| Application name | Anything descriptive, e.g. `Academic Portfolio CMS` |
| Homepage URL | `https://<your-production-domain>` |
| Authorization callback URL | `https://<your-production-domain>/api/callback` |

Register the app, copy the **Client ID**, then **Generate a new client secret** and copy it. The callback URL must match exactly (scheme + host + `/api/callback`), otherwise GitHub rejects the sign-in with a redirect URI mismatch.

The repository is public, so `auth_scope: public_repo` in `config.yml` requests the least privilege it needs. If you later make the repository private, change it to `repo` (and redeploy) so the token can write to it.

### 3. Add Vercel environment variables

In **Vercel → Project → Settings → Environment Variables**, add (Production, and Preview if you want CMS editing on previews):

| Variable | Required | Purpose |
| --- | --- | --- |
| `GITHUB_CLIENT_ID` | Yes | Client ID of the GitHub OAuth App. |
| `GITHUB_CLIENT_SECRET` | Yes | Client secret of the GitHub OAuth App. **Server-only — never prefix with `VITE_`.** |
| `ALLOWED_DOMAINS` | Recommended in production | Comma-separated hostnames/patterns allowed to use OAuth (see below). Leave empty to allow any hostname (handy for local testing, not recommended long-term). |
| `GITHUB_HOSTNAME` | Only for GitHub Enterprise | Defaults to `github.com`. |
| `GITHUB_ALLOW_WORKFLOW_SCOPE` | Leave unset | Set to `true` only if the CMS must request GitHub's `workflow` scope (not needed for this project). |
| `VITE_CONTACT_FORM_ENDPOINT` | Optional | Contact form POST endpoint (see [Contact Form Setup](#contact-form-setup)). |

**`ALLOWED_DOMAINS` examples:**

```env
# Production domain only
ALLOWED_DOMAINS=portfolio.example.com
# Production + Vercel preview deployments
ALLOWED_DOMAINS=portfolio.example.com,*.vercel.app
```

Patterns are anchored to the whole hostname; `*` is a wildcard (`*.vercel.app` matches `demo.vercel.app` and `a.b.vercel.app`, but not `vercel.app` or `evil-vercel.app`). It restricts three things: the OAuth start endpoint (`site_id` query parameter), delivery of tokens by the callback popup page, and CORS for the token-refresh endpoint. Exact hostnames only match themselves — add wildcard entries for subdomains. Leaving `ALLOWED_DOMAINS` empty allows any hostname, which is why it is recommended for production once your domain is fixed.

**Redeploy after changing environment variables** (Vercel → Deployments → ⋯ → Redeploy); Vercel does not apply new environment variables to existing deployments.

### 4. Sign in and edit

1. Visit `https://<your-production-domain>/admin/` (redirected from `/admin`).
2. Click **Sign in with GitHub**, approve the authorization in the popup, and wait for the dashboard to appear.
3. Edit content, upload media, and save. Each save commits to `main`; Vercel rebuilds and publishes the update. The token lives only in the browser session (the refresh token, if GitHub issues one, is refreshed through `POST /api/auth`).

### Local OAuth testing (optional)

To exercise GitHub sign-in locally, run `npx vercel dev` instead of `npm run dev`:

1. Run `npx vercel link` once to link this folder to your Vercel project.
2. Copy `.env.example` → `.env.local` and fill in `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`. For local sign-in, create a **second** GitHub OAuth App whose authorization callback URL is `http://localhost:3000/api/callback` (the port `vercel dev` prints) — GitHub OAuth Apps accept one callback URL each. Alternatively temporarily point your main app's callback URL at localhost, then restore it.
3. Leave `ALLOWED_DOMAINS` empty locally, or include `localhost`.
4. Run `npx vercel dev` and open `http://localhost:3000/admin/`. Choose **Sign in with GitHub** to test the OAuth flow end to end (the local repository option may still appear because the host is localhost, but `npm run dev` is the simpler path when you only want to edit local files).

### Security notes

- **Client secret never reaches the browser.** Only `GITHUB_CLIENT_ID` is sent to GitHub in the redirect URL; `GITHUB_CLIENT_SECRET` is read by the serverless functions from `process.env` (no `VITE_` prefix). Never commit `.env.local`.
- **CSRF protection.** `GET /api/auth` generates a random 32-hex state, stores it in an `HttpOnly; Path=/api; Max-Age=600; SameSite=Lax` cookie named `csrf-token=github_<state>` (plus `Secure` when the request arrived over HTTPS), and passes the same value as GitHub's `state`. `GET /api/callback` only exchanges the code when `state` matches the cookie, and clears the cookie (`Max-Age=0`, same `Path=/api`) on every popup response.
- **Popup hardening.** Callback popup HTML is served with `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, and CSP `default-src 'none'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`. Tokens are escaped (`<`, U+2028, U+2029) before being embedded in inline script. The popup only posts the token back to an opener whose origin matches `ALLOWED_DOMAINS` (or any opener when `ALLOWED_DOMAINS` is empty) after the `authorizing:github` handshake. Error messages carry no secret.
- **Token refresh CORS.** `POST /api/auth` echoes CORS headers only to allowed origins and requires a JSON body with `grant_type: "refresh_token"` and a non-empty `refresh_token`. Opaque (`null`), missing, or disallowed origins get `403 { "error": "unsupported_domain" }`. `OPTIONS /api/auth` answers preflights; other methods get `405` with `Allow: GET, POST, OPTIONS` (callback: `GET` only).
- **Least-privilege scope.** Requested scopes are limited to `repo`, `public_repo`, `user`, `read:user`, `user:email`; unknown scopes fall back to the default `repo,user`. `workflow` is stripped unless `GITHUB_ALLOW_WORKFLOW_SCOPE=true` because it allows editing GitHub Actions workflows.
- **Search-engine hygiene.** `robots.txt` disallows `/admin/` and `/api/`; the admin HTML has a `noindex, nofollow` meta tag; `vercel.json` adds `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store`.
- **Run the checks** after modifying OAuth code: `npm run test:cms` (26 checks covering redirects, cookie flags, scope gating, CSRF rejection, popup escaping, refresh CORS/validation, method guards, and the Vercel entry points).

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

The primary deployment target is **Vercel**, because the CMS OAuth functions run there as part of the same project.

**Build locally to verify:**

```bash
npm run test:cms
npm run build
npm run preview
```

The output is in `dist/`; `public/admin/`, `public/uploads/`, `favicon*`, `robots.txt`, and `images/` are copied into it.

### Vercel

- Framework preset: **Vite** (already set in `vercel.json`), build `npm run build`, output `dist`.
- Functions: `api/auth.js` and `api/callback.js` are auto-detected.
- Environment variables: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, optional `ALLOWED_DOMAINS`, optional `VITE_CONTACT_FORM_ENDPOINT` (see [CMS setup](#cms-setup-production-github-oauth--vercel) and [Contact Form Setup](#contact-form-setup)). Redeploy after adding or changing them.
- `vercel.json` handles `/admin` → `/admin/` and `noindex` / `no-store` headers for `/admin/*` and `/api/*`.

### Other static hosts

The portfolio page itself is static and can be served by any static host, but **the CMS sign-in will not work** without the `/api` functions (Vercel or an equivalent deployment of `lib/github-oauth.js` + `api/`). Local repository editing still works for authors running `npm run dev`.

### GitHub Pages / sub-path hosting

Because the project references files from the site root (`/uploads/…`, `/images/…`, `/admin/…`, favicon links, and the injected canonical/social URLs), deploying under a repository sub-path (e.g. `https://user.github.io/repo/`) requires setting `base: '/repo/'` in `vite.config.js` **and** updating those absolute paths, plus a separate home for the OAuth functions. A root domain (Vercel, or a university subdomain) is the simplest route.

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
- [ ] Complete the GitHub OAuth App + Vercel env setup, set `ALLOWED_DOMAINS`, and redeploy.
- [ ] Run `npm run test:cms` and `npm run build`; click through navigation, CV download, publications search/filter/sort/empty state, profile links, contact form, and CMS sign-in (including one real content save) on desktop and mobile.

---

## Troubleshooting

### CMS & admin

| Symptom | Likely cause & fix |
| --- | --- |
| **“The content manager script could not be loaded”** on `/admin/` | The pinned unpkg CDN script could not be fetched (offline, firewall, or an aggressive content blocker). Check your connection/allowlist `unpkg.com` and reload. |
| **Local repository button missing or disabled** | Local editing is offered only when the site is opened on `localhost`/`127.0.0.1`. Use `npm run dev` (not a LAN IP or a deployed URL) in Chrome or Edge. In Brave, enable the File System Access API flag first; Firefox and Safari are unsupported. |
| **Config error screen on `/admin/` after editing `config.yml`** | YAML is indentation-sensitive. Check colons, quotes, list indentation, and that anchors (`&iconOptions`, `&sectionOptions`) are defined before their `*` references. Revert the last change and re-save. |
| **Popup shows `UNSUPPORTED_DOMAIN`** | The current hostname is not matched by `ALLOWED_DOMAINS`. Add the exact domain (wildcards only match subdomains) or clear the variable for local testing; redeploy after changing it. |
| **Popup shows `MISCONFIGURED_CLIENT`** | `GITHUB_CLIENT_ID` or `GITHUB_CLIENT_SECRET` is missing in that Vercel environment (or `.env.local` under `vercel dev`). Add both and redeploy/restart. |
| **Popup shows `AUTH_CODE_REQUEST_FAILED`** | The callback URL was opened without `code`/`state` (e.g. reloaded popup or denied access). Start sign-in again. |
| **Popup shows `CSRF_DETECTED`** | The `state` parameter does not match the `csrf-token` cookie — the cookie expired (10-minute limit), was blocked, or the flow started on a different host (e.g. `www.` vs apex domain). Start again from the same URL; avoid switching hosts mid-flow. |
| **Popup shows `TOKEN_REQUEST_FAILED` / `MALFORMED_RESPONSE`** | GitHub's token endpoint was unreachable or returned an unexpected payload. Retry shortly; if it persists, verify the OAuth App still exists, the client secret is current, and `GITHUB_HOSTNAME` is set only if you use GitHub Enterprise. |
| **Popup shows `UNSUPPORTED_BACKEND`** | The CMS requested a provider other than `github`; ensure `backend.name: github` in `public/admin/config.yml`. |
| **GitHub error “redirect_uri mismatch”** | The OAuth App's **Authorization callback URL** must be exactly `https://<the-domain-you-opened>/api/callback` (or `http://localhost:3000/api/callback` for `vercel dev`). Edit the OAuth App or use the matching domain. |
| **`/api/auth` returns 404 or the popup never opens properly** | Functions are not deployed, the project root in Vercel is not the repo root, or you are on plain `npm run dev` (Vite does not run Vercel Functions). Deploy the repo root and check Vercel's Functions list; locally use `npx vercel dev`. |
| **`403 {"error":"unsupported_domain"}` on token refresh** | The admin origin is not in `ALLOWED_DOMAINS`. Add it and redeploy; if you intentionally leave it empty, ensure your browser/proxy is sending an `Origin` header. |
| **Saved changes do not appear on the live site** | Saving commits to `main` on GitHub, then Vercel rebuilds. Check the Vercel deployment logs and the latest commits on GitHub; confirm `backend.repo`/`branch` in `config.yml` point to the right repository (especially after forking). |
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
