# Academic Portfolio Website

A modern, responsive single-page portfolio for a university lecturer, built with **React + Vite**, **Tailwind CSS v4**, and **Lucide React**. It presents an academic identity across teaching, research, publications, experience, qualifications, achievements, conferences, professional profiles, and contact details.

> **Important — placeholder content**
> No real lecturer details were supplied, so every factual item is an editable placeholder. Placeholder copy uses `Full Name`, `FN`, `full.name@university.example`, and bracketed tokens such as `[University Name]`. The six sample publications are flagged `isSample: true` and shown with a visible “Sample placeholder” badge and notice banner. The bundled CV PDF is watermarked **“PLACEHOLDER DOCUMENT — NOT A REAL CURRICULUM VITAE”**. Replace everything before publishing.

---

## Features

- **Single-page layout** with sticky navbar, smooth scrolling, scroll-spy active states, and an accessible mobile menu.
- **13 sections**: Navbar, Hero, About, Teaching, Research, Publications, Experience, Qualifications, Achievements, Conferences & Activities, Professional Profiles, Contact, Footer.
- **Publications tools**: live search (title, authors, venue, abstract, keywords), category filters with counts, year sorting (newest/oldest), result summary, empty state, and reset.
- **Working CV download** with a sensible filename.
- **Professional profiles** render only when a real URL is entered; otherwise an honest empty state is shown.
- **Contact form** with inline validation, accessible error messaging, loading/success/error states, and a delivery adapter (`src/services/contactService.js`) that either POSTs JSON to a configured endpoint or opens the visitor's email app with the message pre-filled — it never pretends a message was sent.
- **Accessible**: semantic landmarks, one `h1`, skip link, visible focus styles, labelled controls, `aria-current`/`aria-expanded`/`aria-live`, verified colour contrast, reduced-motion support, and 0 axe-core violations (WCAG 2.1/2.2 A/AA + best-practice) across desktop, mobile, form-error, empty-state, and open-menu states.
- **SEO-ready**: descriptive title/meta description, Open Graph + Twitter/X cards, complete favicon set, `robots.txt`.
- **Fast and lightweight**: no router, no animation libraries, no icon bloat beyond tree-shaken Lucide icons; local SVG artwork; lazy-loaded below-the-fold images.

---

## Tech Stack

| Purpose | Tool |
| --- | --- |
| UI | React 19 |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | Lucide React |
| Fonts | Google Fonts — Playfair Display (headings) & Inter (body) |

No React Router is used: the site is a single page with in-page anchors.

---

## Getting Started

### Prerequisites

- **Node.js 20.19+ or 22.12+** (developed on Node 24) and npm.

### Install and run

```bash
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server with hot reload. |
| `npm run build` | Create a production build in `dist/`. |
| `npm run preview` | Serve the production build locally for a final check. |
| `npm run generate:cv` | Regenerate the clearly-marked placeholder CV PDF (overwrites the file in `public/documents/`). |

---

## Project Structure

```text
.
├── index.html                  # HTML shell, SEO/OG/Twitter meta, favicons, Google Fonts
├── public/
│   ├── documents/
│   │   └── full-name-academic-cv.pdf   # Placeholder — replace with the real CV
│   ├── images/
│   │   └── og-image.png                # Social share preview (1200×630)
│   ├── favicon.ico / favicon.svg / apple-touch-icon.png
│   └── robots.txt
├── scripts/
│   ├── generate-brand-assets.ps1       # Regenerates monogram icons + OG image (Windows)
│   └── generate-placeholder-cv.mjs     # Regenerates the placeholder CV PDF
├── src/
│   ├── assets/images/          # Local editorial SVG artwork (portrait, about, events)
│   ├── components/
│   │   ├── Navbar.jsx  Hero.jsx  About.jsx  Teaching.jsx  Research.jsx
│   │   ├── Publications.jsx  Experience.jsx  Qualifications.jsx
│   │   ├── Achievements.jsx  Conferences.jsx  AcademicProfiles.jsx
│   │   ├── Contact.jsx  Footer.jsx
│   │   └── ui/                 # Icon registry, Reveal, SectionHeading
│   ├── data/lecturerData.js    # ← Single source of truth for all content
│   ├── hooks/useActiveSection.js
│   ├── pages/Home.jsx
│   ├── services/contactService.js
│   ├── App.jsx  main.jsx  index.css
├── .env.example                # Documents the optional contact-form endpoint
└── vite.config.js
```

---

## Updating Lecturer Information

Everything shown on the page comes from **`src/data/lecturerData.js`**. You should not need to edit components for normal content changes.

| What to update | Where in `lecturerData.js` |
| --- | --- |
| Name, initials, title, department, university, location | `site` |
| Email, phone, postal address | `site.email`, `site.phone`, `site.address` |
| Primary navbar items | `navigation` |
| Footer sitemap + scroll-spy tracking | `footerLinks` |
| Hero eyebrow, intro, button labels, research-focus card, three pillars | `hero` |
| Biography paragraphs, philosophy quote, snapshot panel, expertise chips, quick links | `about` |
| Course cards and teaching methodology / mentorship blocks | `teaching` |
| Research areas, current projects, objectives, collaboration call-out | `research` |
| Publication intro text, sample notice, empty-state copy | `publicationsSection` |
| Publication categories and entries | `publicationCategories`, `publications` |
| Experience timeline entries | `experience.items` |
| Degrees, certifications, training | `qualifications` |
| Awards, scholarships, grants, recognition, leadership | `achievements.items` |
| Events (with optional photos) and professional memberships | `conferences` |
| Google Scholar, ORCID, ResearchGate, LinkedIn, Academia.edu, institutional profile | `academicProfiles.items` |
| Contact heading/description/form copy | `contact` |
| Footer tagline | `footer` |

**Icons:** cards reference icons by name (e.g. `icon: 'Microscope'`). The available names are registered in `src/components/ui/Icon.jsx`; import and add any extra Lucide icon there first. Unknown names safely fall back to `BookOpen`.

### Sync the static SEO metadata

`index.html` contains the page `<title>`, meta description, Open Graph and Twitter/X tags. Update the name/description there too when you personalise the site. After you have a real domain, you can also add an absolute `og:image` URL (e.g. `https://your-domain.edu/images/og-image.png`), since some social platforms require absolute image URLs.

---

## Replacing the Profile Photograph

1. Save your photo, ideally a portrait crop around **4:5** (e.g. 800×1000 px, WebP or optimised JPG/PNG).
   - Put it in `src/assets/images/` and import it at the top of `src/data/lecturerData.js`, **or**
   - Put it in `public/images/` and reference it by path, e.g. `profileImage: '/images/profile.jpg'`.
2. In `lecturerData.js` → `site`:
   ```js
   import profilePhoto from '../assets/images/profile.jpg'

   // ...
   profileImage: profilePhoto,
   profileImageAlt: 'Portrait of Dr Full Name in academic dress',
   profileImageIsPlaceholder: false, // hides the “Portrait placeholder” badge
   ```
3. Describe the photo meaningfully in `profileImageAlt`.

**About visual:** replace `site.aboutImage` / `site.aboutImageAlt` the same way, and adjust `about.imageBadge` (currently `Academia`).

**Conference photos:** in `conferences.events[]`, set `image` (imported asset or `/images/...` path) and `imageAlt`. Leave `image: ''` to keep the styled placeholder panel with the event's `icon`.

---

## Adding Publications

Edit the `publications` array in `src/data/lecturerData.js`. Each entry supports:

```js
{
  id: 'unique-slug-2026',                 // must be unique
  category: 'Journal Articles',           // must match one of publicationCategories
  title: 'Full publication title',
  authors: 'A. Author, B. Co-author',
  year: 2026,
  venue: 'Journal Name, Vol. 12, Issue 3, pp. 1–20',
  doi: '10.1234/example.2026.001',        // optional; renders https://doi.org/<doi>
  url: 'https://publisher.example/article', // optional; takes priority over doi
  pdf: '/documents/my-article.pdf',       // optional; put the file in public/documents/
  abstract: 'One or two sentences summarising the work.',
  keywords: ['keyword one', 'keyword two'],
  isSample: false,                        // omit or set false for real publications
}
```

- **Removing sample records:** delete the six entries whose `id` starts with `sample-` (or replace them with your own). When no entry has `isSample: true`, the sample notice banner and “Sample placeholder” badges disappear automatically.
- **Links:** “View publication” appears only when `url` or `doi` is set; “Download PDF” appears only when `pdf` is set. Both open in a new tab with `rel="noopener noreferrer"` and screen-reader text noting the new tab.
- **Search** covers title, authors, venue, abstract, category, year, and keywords.
- **Categories:** edit `publicationCategories` if your field needs different labels — keep `'All'` first.
- **No publications yet?** Set `publications: []` and the section displays its “Publications will be listed here” state.

---

## Uploading the Academic CV

The Download CV buttons (navbar hero, mobile menu) use `site.cvFile` and `site.cvFileName`.

1. Place your real PDF in `public/documents/` (replace `public/documents/full-name-academic-cv.pdf`, or add a new file).
2. In `lecturerData.js` → `site`:
   ```js
   cvFile: '/documents/full-name-academic-cv.pdf', // path inside public/
   cvFileName: 'Full-Name-Academic-CV.pdf',        // filename visitors download
   ```
3. Verify the download from both the hero button and the mobile menu.

`npm run generate:cv` only recreates the watermarked placeholder — do not run it after adding your real CV unless you want the placeholder back.

---

## Activating Professional Profiles

In `lecturerData.js` → `academicProfiles.items`, paste full URLs (`https://…`) into `url`:

```js
{ id: 'orcid', name: 'ORCID', url: 'https://orcid.org/0000-0000-0000-0000', description: 'Verified researcher identifier and works' },
```

- Platforms with an empty `url` are **not rendered anywhere** (Profiles section, footer social icons, Contact panel).
- When every URL is empty, the Profiles section shows the “Profile links coming soon” panel.
- Supported ids with branded marks: `googleScholar`, `orcid`, `researchGate`, `linkedin`, `academia`, `institution`.
- A configured LinkedIn URL also adds a “Connect on LinkedIn” item to the Contact section.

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
   (`.env.local` is git-ignored. Restart the dev server after changing it.)
3. The form POSTs JSON `{ name, email, subject, message }` with `Accept: application/json`. Network failures and non-OK responses show an inline error with a direct email fallback. On success, the form clears and confirms the message was sent; the helper text switches to “Your details are used only to respond to your enquiry.”

To use a different payload format or provider, edit `src/services/contactService.js` — the component only calls `sendContactMessage()`.

---

## Brand Assets, Icons & OG Image

- `site.initials` feeds the navbar/footer monogram and hero badge. The Google Fonts link, Tailwind theme, and colour palette live in `index.html` and `src/index.css`.
- **Regenerate the monogram marks and OG image** (Windows, uses `System.Drawing`): edit the name/initials/strings inside `scripts/generate-brand-assets.ps1`, then run:
  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts/generate-brand-assets.ps1
  ```
  This writes `public/apple-touch-icon.png`, `public/images/og-image.png`, and a 64×64 `public/favicon-64.png`. Wrap that PNG into `public/favicon.ico` and remove the temporary PNG with this one-liner (run from the project root):
  ```bash
  node -e "const fs=require('fs');const png=fs.readFileSync('public/favicon-64.png');const h=Buffer.alloc(22);h.writeUInt16LE(1,2);h.writeUInt16LE(1,4);h[6]=64;h[7]=64;h.writeUInt16LE(1,10);h.writeUInt16LE(32,12);h.writeUInt32LE(png.length,14);h.writeUInt32LE(22,18);fs.writeFileSync('public/favicon.ico',Buffer.concat([h,png]));fs.unlinkSync('public/favicon-64.png');"
  ```
  (Or replace `public/favicon.ico` with your own icon and delete `favicon-64.png`.)
- Update the initials inside `public/favicon.svg` by hand to match `site.initials`.

---

## Deployment

The site is a fully static single page (no server routes), so any static host works.

**Build locally to verify:**

```bash
npm run build
npm run preview
```

The output is in `dist/`.

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`
- Add `VITE_CONTACT_FORM_ENDPOINT` under *Site settings → Environment variables* if using a form endpoint.

### Vercel

- Framework preset: **Vite** (build `npm run build`, output `dist`).
- Add `VITE_CONTACT_FORM_ENDPOINT` in *Project Settings → Environment Variables*.

### GitHub Pages / sub-path hosting

Because this project references some files from the site root (`/documents/…`, `/images/…`, favicon links, `site.cvFile`, `site.profileImage` if moved to `public/`), deploying under a repository sub-path (e.g. `https://user.github.io/repo/`) requires setting `base: '/repo/'` in `vite.config.js` **and** updating those absolute paths. The simplest route is a root domain (Netlify, Vercel, Cloudflare Pages, or a university subdomain).

### Before you publish — checklist

- [ ] Replace all `[...]` placeholder text and `Full Name` / `FN` / `.example` details.
- [ ] Replace the placeholder portrait and About artwork (and event illustrations if desired).
- [ ] Add real publications and remove/convert every `sample-` entry (`isSample`).
- [ ] Replace the placeholder CV at `public/documents/` and update `site.cvFileName`.
- [ ] Add real profile URLs (or leave the empty state if none exist yet).
- [ ] Configure `VITE_CONTACT_FORM_ENDPOINT` or keep the honest mailto fallback.
- [ ] Update `index.html` title, description, and OG/Twitter metadata; regenerate `og-image.png` and favicons with your initials.
- [ ] Run `npm run build` and click through navigation, CV download, publications filters, CV/profile links, and the contact form on desktop and mobile.

---

## Notes on Content Integrity

- No credentials, publications, awards, or links were invented: every factual field is bracketed placeholder text, a sample entry, or an empty URL.
- External links are rendered only from configured URLs in `lecturerData.js`; there are no `href="#"` or dead buttons.
- Placeholder illustrations are original local SVGs (portrait, academic workspace, lecture theatre, colloquium), so nothing depends on third-party stock images.
