// Injects SEO and social-sharing metadata from content/site.json into index.html
// on every dev request and production build. Values are edited in the CMS
// (Site Settings & SEO → SEO & Social Sharing), so no static meta tags live in
// index.html.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const SEO_SOURCE = 'content/site.json'
const DEFAULT_OG_IMAGE = '/images/og-image.png'

export const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

const meta = (attrName, attrValue, content) => {
  const value = String(content ?? '').trim()
  if (!value) return ''
  return `    <meta ${attrName}="${escapeHtml(attrValue)}" content="${escapeHtml(value)}" />`
}

const normalizeSiteUrl = (value) => {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return ''
  try {
    const url = new URL(trimmed)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return ''
    return url.href.replace(/\/+$/, '')
  } catch {
    return ''
  }
}

const toAbsoluteUrl = (value, siteUrl) => {
  const trimmed = String(value ?? '').trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (!siteUrl) return trimmed
  return `${siteUrl}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`
}

// The bundled OG image (public/images/og-image.png) is 1200 × 630. Only emit
// dimensions for that known file so custom uploads are not described wrongly.
const isBundledOgImage = (value) => {
  const trimmed = String(value ?? '').trim()
  if (trimmed === DEFAULT_OG_IMAGE) return true
  try {
    return new URL(trimmed, 'https://example.invalid').pathname === DEFAULT_OG_IMAGE
  } catch {
    return false
  }
}

export const readSeo = (root = process.cwd()) => {
  const filePath = resolve(root, SEO_SOURCE)
  try {
    const parsed = JSON.parse(readFileSync(filePath, 'utf8'))
    return parsed && typeof parsed.seo === 'object' && parsed.seo ? parsed.seo : {}
  } catch (error) {
    throw new Error(`[seo] Unable to read ${SEO_SOURCE}: ${error.message}`)
  }
}

export const buildSeoHead = (seo = {}) => {
  const siteUrl = normalizeSiteUrl(seo.siteUrl)
  const ogImage = toAbsoluteUrl(seo.ogImage, siteUrl)
  const twitterImage = toAbsoluteUrl(seo.twitterImage || seo.ogImage, siteUrl)
  const canonical = siteUrl ? `${siteUrl}/` : ''

  const lines = [
    seo.title ? `    <title>${escapeHtml(seo.title)}</title>` : '',
    meta('name', 'description', seo.description),
    meta('name', 'author', seo.author),
    meta('name', 'robots', 'index, follow'),
    meta('name', 'theme-color', seo.themeColor || '#142B4A'),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', seo.siteName),
    meta('property', 'og:title', seo.ogTitle || seo.title),
    meta('property', 'og:description', seo.ogDescription || seo.description),
    meta('property', 'og:url', canonical),
    meta('property', 'og:image', ogImage),
    ...(ogImage && isBundledOgImage(seo.ogImage)
      ? [meta('property', 'og:image:width', '1200'), meta('property', 'og:image:height', '630')]
      : []),
    meta('property', 'og:image:alt', seo.ogImageAlt),
    meta('property', 'og:locale', 'en_US'),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', seo.twitterTitle || seo.title),
    meta('name', 'twitter:description', seo.twitterDescription || seo.description),
    meta('name', 'twitter:image', twitterImage),
    canonical ? `    <link rel="canonical" href="${escapeHtml(canonical)}" />` : '',
  ]

  return lines.filter(Boolean).join('\n')
}

export const injectSeo = (html, seo) => {
  const head = buildSeoHead(seo)
  if (!head) return html
  if (!/<\/head>/i.test(html)) return html
  return html.replace(/<\/head>/i, `${head}\n  </head>`)
}

/**
 * Vite plugin that injects SEO metadata from content/site.json.
 * @returns {import('vite').Plugin}
 */
export default function seoPlugin() {
  let root = process.cwd()
  return {
    name: 'academic-portfolio-seo',
    configResolved(config) {
      root = config.root
    },
    transformIndexHtml(html) {
      return injectSeo(html, readSeo(root))
    },
  }
}
