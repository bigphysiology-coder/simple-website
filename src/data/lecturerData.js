// ============================================================================
// CONTENT LOADER — reads the JSON files in /content managed by Sveltia CMS.
// ----------------------------------------------------------------------------
// Edit content through the CMS at /admin/ (see README.md), not in this file.
// • content/site.json — identity, contact, CV, images, navigation, footer, SEO
// • content/home.json — hero + about sections
// • content/<section>.json — one file per page section
// • content/publications/<slug>.json — one file per publication, id = filename
//
// • Anything inside [square brackets] is placeholder copy. Replace it with
//   verified information before publishing.
// • Entries flagged `isSample: true` (publications) are clearly-labelled layout
//   placeholders — they are NOT real publications.
// • Platform links are only rendered when a non-empty `url` is provided.
// ============================================================================

import siteContent from '../../content/site.json'
import homeContent from '../../content/home.json'
import teaching from '../../content/teaching.json'
import research from '../../content/research.json'
import publicationsSection from '../../content/publications.json'
import experience from '../../content/experience.json'
import qualifications from '../../content/qualifications.json'
import achievements from '../../content/achievements.json'
import conferences from '../../content/conferences.json'
import academicProfiles from '../../content/academic-profiles.json'
import contact from '../../content/contact.json'

// Fixed category order used by the publications filter UI.
export const publicationCategories = [
  'All',
  'Journal Articles',
  'Conference Papers',
  'Books and Book Chapters',
  'Research Reports',
]

// One JSON file per publication in content/publications/. The entry id is the
// filename without `.json`, so renaming the file changes the id/slug.
const publicationModules = import.meta.glob('../../content/publications/*.json', {
  eager: true,
  import: 'default',
})

const publications = Object.entries(publicationModules)
  .map(([path, entry]) => ({
    id: path.split('/').pop().replace(/\.json$/i, ''),
    category: entry.category || 'Journal Articles',
    title: entry.title || '',
    authors: entry.authors || '',
    year: entry.year ?? '',
    venue: entry.venue || '',
    doi: entry.doi || '',
    url: entry.url || '',
    pdf: entry.pdf || '',
    abstract: entry.abstract || '',
    keywords: Array.isArray(entry.keywords) ? entry.keywords : [],
    isSample: Boolean(entry.isSample),
  }))
  // Newest first, then alphabetical by id for a stable order on ties.
  .sort((a, b) => Number(b.year) - Number(a.year) || String(a.id).localeCompare(String(b.id)))

export const lecturerData = {
  site: siteContent.site,
  navigation: siteContent.navigation,
  footerLinks: siteContent.footerLinks,
  footer: siteContent.footer,
  seo: siteContent.seo,
  hero: homeContent.hero,
  about: homeContent.about,
  teaching,
  research,
  publications,
  publicationCategories,
  publicationsSection,
  experience,
  qualifications,
  achievements,
  conferences,
  academicProfiles,
  contact,
}

export default lecturerData
