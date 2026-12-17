import { ArrowRight, ArrowUpRight, Download, Landmark, Microscope } from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import Icon from './ui/Icon'

const { site, hero } = lecturerData

export default function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative overflow-hidden bg-white">
      {/* Restrained decorative geometry */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-44 top-24 hidden h-[32rem] w-[32rem] rounded-full bg-mist lg:block" />
        <div className="absolute -left-24 top-32 hidden h-64 w-64 rounded-full border border-gold/25 sm:block" />
        <div className="absolute left-[44%] top-16 hidden h-28 w-40 dot-grid opacity-40 lg:block" />
        <div className="absolute bottom-40 left-1/2 h-px w-40 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
      </div>

      <div className="shell relative grid items-center gap-14 py-12 sm:py-16 lg:grid-cols-12 lg:gap-8 lg:py-20 xl:gap-12">
        {/* Introduction */}
        <div className="lg:col-span-7">
          <div className="hero-rise flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-9 bg-gold" />
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-gold-ink">
              {hero.eyebrow}
            </p>
          </div>

          <h1
            id="hero-title"
            className="hero-rise mt-5 font-display text-[3.2rem] font-semibold leading-[1.04] tracking-[-0.025em] text-navy sm:text-6xl lg:text-[4.1rem] xl:text-[4.65rem]"
            style={{ animationDelay: '70ms' }}
          >
            {site.name}
            <span aria-hidden="true" className="ml-1 inline-block h-2.5 w-2.5 rounded-full bg-gold align-baseline sm:h-3 sm:w-3" />
          </h1>

          <p
            className="hero-rise mt-5 flex items-start gap-3 text-base font-medium leading-7 text-ink sm:items-center sm:text-lg"
            style={{ animationDelay: '130ms' }}
          >
            <span aria-hidden="true" className="mt-1.5 hidden h-8 w-[3px] shrink-0 rounded-full bg-gold sm:mt-0 sm:block" />
            <span>{site.academicTitle}</span>
          </p>

          <p
            className="hero-rise mt-6 max-w-2xl text-[0.975rem] leading-8 text-muted sm:text-[1.05rem]"
            style={{ animationDelay: '190ms' }}
          >
            {hero.intro}
          </p>

          <div
            className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
            style={{ animationDelay: '250ms' }}
          >
            <a
              href="#about"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-navy px-6 text-sm font-semibold text-white shadow-[0_14px_28px_-14px_rgba(20,43,74,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-navy-soft"
            >
              {hero.primaryCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={site.cvFile}
              download={site.cvFileName}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-navy/15 bg-white px-6 text-sm font-semibold text-navy transition-all duration-200 hover:-translate-y-0.5 hover:border-navy/30 hover:bg-mist"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {hero.secondaryCta}
            </a>

            <a
              href="#contact"
              className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-navy underline decoration-gold decoration-2 underline-offset-[6px] transition-colors hover:text-royal hover:decoration-royal"
            >
              {hero.tertiaryCta}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <p
            className="hero-rise mt-8 flex items-center gap-2.5 text-sm text-muted"
            style={{ animationDelay: '310ms' }}
          >
            <Landmark className="h-4 w-4 shrink-0 text-gold-ink" aria-hidden="true" />
            <span>
              {site.department} <span className="mx-1.5 text-line">•</span> {site.university}
            </span>
          </p>
        </div>

        {/* Portrait composition */}
        <div className="hero-portrait lg:col-span-5">
          <div className="relative mx-auto w-full max-w-[22rem] pb-9 sm:max-w-[25rem] lg:max-w-[26rem]">
            <div aria-hidden="true" className="absolute -right-4 -top-4 h-24 w-24 dot-grid opacity-60" />
            <div
              aria-hidden="true"
              className="absolute -left-5 bottom-20 hidden h-32 w-32 rounded-full border border-gold/45 sm:block"
            />

            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -bottom-4 left-5 right-5 top-8 rounded-[2.1rem] border border-gold/55"
              />
              <div className="relative overflow-hidden rounded-[2rem] bg-mist shadow-float ring-1 ring-line">
                <img
                  src={site.profileImage}
                  alt={site.profileImageAlt}
                  width="800"
                  height="1000"
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-[4/5] h-auto w-full object-cover"
                />

                <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/92 px-3.5 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-navy shadow-sm backdrop-blur-sm">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
                  {site.profileImageIsPlaceholder ? hero.portraitPlaceholderLabel : hero.portraitBadge}
                </div>

                <div
                  aria-hidden="true"
                  className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-xl border border-gold/40 bg-navy/90 font-display text-base font-semibold text-gold-light backdrop-blur-sm"
                >
                  {site.initials}
                </div>
              </div>

              {/* Floating research-focus card */}
              <div className="absolute -bottom-6 right-0 w-[min(18.5rem,86%)] rounded-2xl border border-line bg-white p-4 shadow-float sm:-right-4 lg:-right-5">
                <div className="flex items-center gap-3.5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-gold">
                    <Microscope className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-gold-ink">
                      {hero.focusCard.label}
                    </p>
                    <p className="mt-1 truncate font-display text-[1.05rem] font-semibold text-navy">
                      {hero.focusCard.value}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Academic pillars strip */}
      <div className="relative border-t border-line bg-mist/70">
        <div className="shell grid sm:grid-cols-3">
          {hero.pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="flex gap-4 border-t border-line py-6 first:border-t-0 sm:border-l sm:border-t-0 sm:px-6 sm:py-7 sm:first:border-l-0 sm:first:pl-0 sm:last:pr-0 lg:px-8"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-gold-ink shadow-sm ring-1 ring-line">
                <Icon name={pillar.icon} className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-[1.1rem] font-semibold text-navy">{pillar.title}</p>
                <p className="mt-1.5 text-sm leading-6 text-muted">{pillar.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
