import { useEffect, useRef, useState } from 'react'
import { Download, Menu, X } from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import { useActiveSection } from '../hooks/useActiveSection'

const { site, navigation, footerLinks } = lecturerData
// Track every section so sections outside the primary nav do not leave a
// misleading highlight on an unrelated navigation item.
const trackedSectionIds = footerLinks.map((item) => item.id)
const primaryNavIds = new Set(navigation.map((item) => item.id))

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuButtonRef = useRef(null)
  const currentSection = useActiveSection(trackedSectionIds)
  const activeId = primaryNavIds.has(currentSection) ? currentSection : null

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  const closeMenu = () => setOpen(false)

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur-md transition-shadow duration-300 ${
        scrolled ? 'border-line shadow-[0_10px_30px_-18px_rgba(20,43,74,0.35)]' : 'border-line/70'
      }`}
    >
      <div aria-hidden="true" className="h-[3px] w-full bg-navy">
        <div className="h-full w-24 bg-gold" />
      </div>

      <nav aria-label="Primary" className="shell relative flex h-[4.5rem] items-center justify-between gap-6">
        <a href="#home" onClick={closeMenu} className="group flex shrink-0 items-center gap-3 rounded-lg">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy font-display text-lg font-semibold leading-none text-gold-light ring-1 ring-inset ring-gold/40 transition-colors duration-300 group-hover:bg-navy-soft"
          >
            {site.initials}
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-[1.1rem] font-semibold tracking-[-0.01em] text-navy">
              {site.name}
            </span>
            <span className="mt-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-muted">
              Academic Portfolio
              <span className="sr-only"> — back to top</span>
            </span>
          </span>
        </a>

        <ul className="hidden items-center gap-5 lg:flex xl:gap-7">
          {navigation.map((item) => {
            const isActive = activeId === item.id
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`group/link relative inline-flex items-center py-2 text-[0.8125rem] font-medium tracking-[0.01em] transition-colors duration-200 ${
                    isActive ? 'text-navy' : 'text-ink/75 hover:text-navy'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full bg-gold transition-transform duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover/link:scale-x-100'
                    }`}
                  />
                </a>
              </li>
            )
          })}
        </ul>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white text-navy transition-colors duration-200 hover:border-navy/25 hover:bg-mist lg:hidden"
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>

        {open && (
          <div
            id="mobile-menu"
            className="absolute inset-x-0 top-full border-b border-line bg-white shadow-[0_24px_50px_-20px_rgba(20,43,74,0.35)] lg:hidden"
          >
            <div className="shell max-h-[calc(100dvh-5.5rem)] overflow-y-auto py-4">
              <ul className="space-y-1">
                {navigation.map((item) => {
                  const isActive = activeId === item.id
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={closeMenu}
                        aria-current={isActive ? 'location' : undefined}
                        className={`flex min-h-12 items-center justify-between rounded-xl px-4 text-[0.95rem] font-medium transition-colors ${
                          isActive
                            ? 'bg-mist text-navy'
                            : 'text-ink/80 hover:bg-mist/70 hover:text-navy'
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />}
                      </a>
                    </li>
                  )
                })}
              </ul>

              <a
                href={site.cvFile}
                download={site.cvFileName}
                onClick={closeMenu}
                className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl border border-navy/15 px-4 text-sm font-semibold text-navy transition-colors hover:bg-mist"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Academic CV
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
