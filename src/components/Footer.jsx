import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUp, Mail } from 'lucide-react'
import { lecturerData } from '../data/lecturerData'

const { site, footer, footerLinks, academicProfiles } = lecturerData
const configuredProfiles = academicProfiles.items.filter((item) => item.url && item.url.trim())

const markStyles = {
  googleScholar: { mark: 'GS', className: 'bg-royal text-white' },
  orcid: { mark: 'iD', className: 'bg-[#A6CE39] text-navy' },
  researchGate: { mark: 'RG', className: 'bg-[#0F766E] text-white' },
  linkedin: { mark: 'in', className: 'bg-[#0A66C2] text-white' },
  academia: { mark: 'A', className: 'bg-white/15 text-white' },
  institution: { mark: 'IP', className: 'bg-white/15 text-gold-light' },
}

export default function Footer() {
  const [showBackToTop, setShowBackToTop] = useState(false)
  const year = new Date().getFullYear()

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 480)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToTop = () => {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
  }

  return (
    <footer className="on-dark relative overflow-hidden bg-navy-deep text-white">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 right-[-4rem] h-64 w-64 rounded-full border border-gold/15"
      />

      <div className="shell relative py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Identity */}
          <div className="lg:col-span-5">
            <a href="#home" className="inline-flex items-center gap-3 rounded-lg">
              <span
                aria-hidden="true"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.06] font-display text-lg font-semibold leading-none text-gold-light ring-1 ring-inset ring-gold/40"
              >
                {site.initials}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-display text-[1.35rem] font-semibold text-white">{site.name}</span>
                <span className="mt-1 text-xs font-medium text-white/65">
                  {site.academicTitle}
                  <span className="sr-only"> — back to top</span>
                </span>
              </span>
            </a>

            <p className="mt-5 max-w-md text-sm leading-7 text-white/65">{footer.tagline}</p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href={`mailto:${site.email}`}
                aria-label={`Email ${site.name}`}
                className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.06] text-white ring-1 ring-inset ring-white/10 transition-colors hover:bg-gold hover:text-navy"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
              {configuredProfiles.map((profile) => {
                const style = markStyles[profile.id] || {
                  mark: profile.name.charAt(0).toUpperCase(),
                  className: 'bg-white/10 text-white',
                }
                return (
                  <a
                    key={profile.id}
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${profile.name} (opens in a new tab)`}
                    className={`grid h-10 min-w-10 place-items-center rounded-xl px-2 text-xs font-bold tracking-tight ring-1 ring-inset ring-white/10 transition-transform duration-200 hover:-translate-y-0.5 ${style.className}`}
                  >
                    {style.mark}
                  </a>
                )
              })}
            </div>
          </div>

          {/* Quick navigation */}
          <nav aria-label="Footer" className="lg:col-span-4">
            <h2 className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-light">Explore</h2>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {footerLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className="inline-flex min-h-8 items-center text-sm text-white/70 transition-colors duration-200 hover:text-gold-light"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact summary */}
          <div className="lg:col-span-3">
            <h2 className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-light">Get in Touch</h2>
            <a
              href={`mailto:${site.email}`}
              className="mt-5 inline-flex items-start gap-2.5 break-all text-sm leading-6 text-white/80 transition-colors hover:text-gold-light"
            >
              <Mail className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>{site.email}</span>
            </a>
            <p className="mt-3 text-sm leading-7 text-white/65">
              {site.department}
              <br />
              {site.university}
            </p>
            <a
              href="#contact"
              className="group mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-gold-light transition-colors hover:text-white"
            >
              Send a message
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="shell flex flex-col gap-2 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <p>Academic Portfolio</p>
        </div>
      </div>

      {/* Back-to-top button */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        aria-hidden={!showBackToTop}
        tabIndex={showBackToTop ? 0 : -1}
        className={`fixed bottom-6 right-5 z-40 grid h-11 w-11 place-items-center rounded-full bg-white text-navy shadow-float ring-1 ring-navy/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-navy hover:text-white sm:bottom-8 sm:right-8 ${
          showBackToTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <ArrowUp className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
      </button>
    </footer>
  )
}
