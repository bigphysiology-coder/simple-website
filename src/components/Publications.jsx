import { useMemo, useState } from 'react'
import {
  ArrowUpDown,
  BookMarked,
  Download,
  ExternalLink,
  Info,
  RotateCcw,
  Search,
  SearchX,
  X,
} from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import Reveal from './ui/Reveal'
import SectionHeading from './ui/SectionHeading'

const { publications, publicationCategories, publicationsSection } = lecturerData

const categoryStyles = {
  'Journal Articles': 'bg-royal/10 text-royal-dark ring-royal/20',
  'Conference Papers': 'bg-gold/15 text-gold-ink ring-gold/35',
  'Books and Book Chapters': 'bg-navy/[0.07] text-navy ring-navy/15',
  'Research Reports': 'bg-mist text-ink/80 ring-line',
}

const normalize = (value) => String(value ?? '').toLowerCase()

function getExternalUrl(publication) {
  if (publication.url) return publication.url
  if (publication.doi) {
    return publication.doi.startsWith('http') ? publication.doi : `https://doi.org/${publication.doi}`
  }
  return ''
}

export default function Publications() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(publicationCategories[0] || 'All')
  const [sortOrder, setSortOrder] = useState('desc')

  const hasPublications = publications.length > 0
  const hasSamples = useMemo(() => publications.some((item) => item.isSample), [])

  const counts = useMemo(() => {
    const result = {}
    publications.forEach((item) => {
      result[item.category] = (result[item.category] || 0) + 1
    })
    return result
  }, [])

  const filtered = useMemo(() => {
    const tokens = normalize(query).trim().split(/\s+/).filter(Boolean)

    return publications
      .filter((item) => category === 'All' || item.category === category)
      .filter((item) => {
        if (!tokens.length) return true
        const haystack = normalize(
          [
            item.title,
            item.authors,
            item.venue,
            item.abstract,
            item.category,
            item.year,
            ...(item.keywords || []),
          ].join(' '),
        )
        return tokens.every((token) => haystack.includes(token))
      })
      .slice()
      .sort((a, b) => {
        const yearDifference = Number(b.year) - Number(a.year)
        if (yearDifference !== 0) return sortOrder === 'desc' ? yearDifference : -yearDifference
        return sortOrder === 'desc'
          ? String(b.id).localeCompare(String(a.id))
          : String(a.id).localeCompare(String(b.id))
      })
  }, [query, category, sortOrder])

  const isFiltered = query.trim() !== '' || category !== (publicationCategories[0] || 'All')

  const resetFilters = () => {
    setQuery('')
    setCategory(publicationCategories[0] || 'All')
    setSortOrder('desc')
  }

  return (
    <section
      id="publications"
      aria-labelledby="publications-title"
      className="border-y border-line bg-mist py-20 sm:py-24 lg:py-28"
    >
      <div className="shell">
        <Reveal>
          <SectionHeading
            id="publications-title"
            eyebrow={publicationsSection.eyebrow}
            title={publicationsSection.title}
            description={publicationsSection.description}
          />
        </Reveal>

        {hasSamples && (
          <Reveal delay={60}>
            <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-4 sm:flex-row sm:items-start sm:gap-3.5 sm:p-5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-gold-ink ring-1 ring-gold/30">
                <Info className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-sm leading-7 text-ink/85">{publicationsSection.sampleNotice}</p>
            </div>
          </Reveal>
        )}

        {hasPublications && (
          <Reveal delay={100}>
            <div className="mt-6 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative flex-1">
                  <label htmlFor="publication-search" className="sr-only">
                    Search publications by title, author, venue, or keyword
                  </label>
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 h-[1.05rem] w-[1.05rem] -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="publication-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search title, author, or keyword…"
                    className="h-12 w-full rounded-xl border border-line bg-mist/60 pl-11 pr-11 text-sm text-ink transition placeholder:text-muted/80 focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-royal/20"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear publication search"
                      className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-white hover:text-navy"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="relative lg:w-56">
                  <label htmlFor="publication-sort" className="sr-only">
                    Sort publications by year
                  </label>
                  <ArrowUpDown
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <select
                    id="publication-sort"
                    value={sortOrder}
                    onChange={(event) => setSortOrder(event.target.value)}
                    className="h-12 w-full rounded-xl border border-line bg-mist/60 pl-10 pr-3 text-sm font-medium text-navy transition focus:border-royal focus:bg-white focus:outline-none focus:ring-2 focus:ring-royal/20"
                  >
                    <option value="desc">Newest first</option>
                    <option value="asc">Oldest first</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                {publicationCategories.map((item) => {
                  const isActive = category === item
                  const count = item === 'All' ? publications.length : counts[item] || 0
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 py-2 text-[0.78rem] font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-navy text-white shadow-sm'
                          : 'bg-mist text-ink/75 ring-1 ring-inset ring-line hover:bg-white hover:text-navy'
                      }`}
                    >
                      {item}
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[0.65rem] leading-none ${
                          isActive ? 'bg-white/15 text-white' : 'bg-white text-muted ring-1 ring-line'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </Reveal>
        )}

        {/* Results summary */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p aria-live="polite" className="text-sm text-muted">
            {hasPublications ? (
              <>
                Showing <span className="font-semibold text-navy">{filtered.length}</span> of{' '}
                <span className="font-semibold text-navy">{publications.length}</span>{' '}
                {publications.length === 1 ? 'publication' : 'publications'}
                {category !== 'All' && (
                  <>
                    {' '}
                    in <span className="font-medium text-ink">{category}</span>
                  </>
                )}
                {query.trim() && (
                  <>
                    {' '}
                    matching “<span className="font-medium text-ink">{query.trim()}</span>”
                  </>
                )}
              </>
            ) : (
              'No publications are listed yet.'
            )}
          </p>

          {hasPublications && isFiltered && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-10 items-center gap-1.5 self-start rounded-lg text-sm font-semibold text-royal transition-colors hover:text-royal-dark sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset filters
            </button>
          )}
        </div>

        {/* Publication list / empty state */}
        {filtered.length > 0 ? (
          <div className="mt-4 space-y-4">
            {filtered.map((publication) => {
              const externalUrl = getExternalUrl(publication)
              const style = categoryStyles[publication.category] || categoryStyles['Research Reports']

              return (
                <article
                  key={publication.id}
                  className="group rounded-2xl border border-line bg-white p-5 shadow-card transition-all duration-300 hover:border-navy/15 hover:shadow-lift sm:p-7"
                >
                  <div className="grid gap-4 sm:grid-cols-[4.25rem_1fr] sm:gap-6">
                    <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-3">
                      <span className="font-display text-[2rem] font-semibold leading-none text-navy">
                        {publication.year}
                      </span>
                      <span aria-hidden="true" className="hidden h-px w-8 bg-gold sm:block" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-[0.68rem] font-semibold ring-1 ring-inset ${style}`}
                        >
                          {publication.category}
                        </span>
                        {publication.isSample && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-gold/70 bg-gold/10 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.1em] text-gold-ink">
                            <Info className="h-3 w-3" aria-hidden="true" />
                            Sample placeholder
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 font-display text-[1.3rem] font-semibold leading-snug text-navy transition-colors duration-200 group-hover:text-royal-dark sm:text-[1.45rem]">
                        {publication.title}
                      </h3>

                      <p className="mt-2 text-sm font-medium text-ink/85">{publication.authors}</p>

                      <p className="mt-1.5 flex items-start gap-2 text-sm leading-6 text-muted">
                        <BookMarked className="mt-1 h-4 w-4 shrink-0 text-gold-ink" aria-hidden="true" />
                        <span>{publication.venue}</span>
                      </p>

                      {publication.abstract && (
                        <p className="mt-4 text-sm leading-7 text-muted">{publication.abstract}</p>
                      )}

                      {(externalUrl || publication.pdf) && (
                        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
                          {externalUrl && (
                            <a
                              href={externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-navy/15 bg-white px-4 text-sm font-semibold text-navy transition-colors hover:bg-mist"
                            >
                              <ExternalLink className="h-4 w-4" aria-hidden="true" />
                              View publication
                              <span className="sr-only"> (opens in a new tab)</span>
                            </a>
                          )}
                          {publication.pdf && (
                            <a
                              href={publication.pdf}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-soft"
                            >
                              <Download className="h-4 w-4" aria-hidden="true" />
                              Download PDF
                              <span className="sr-only"> (opens in a new tab)</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-navy/15 bg-white/75 px-6 py-14 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-mist text-navy ring-1 ring-inset ring-line">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold text-navy">
              {hasPublications ? publicationsSection.emptyTitle : publicationsSection.noItemsTitle}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted">
              {hasPublications ? publicationsSection.emptyText : publicationsSection.noItemsText}
            </p>
            {hasPublications && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-soft"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset search & filters
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
