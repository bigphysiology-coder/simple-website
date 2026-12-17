import { ArrowRight, Quote } from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import Icon from './ui/Icon'
import Reveal from './ui/Reveal'
import SectionHeading from './ui/SectionHeading'

const { site, about } = lecturerData

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative bg-white py-20 sm:py-24 lg:py-28">
      <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-14 xl:gap-20">
        {/* Academic visual + philosophy */}
        <Reveal className="order-2 lg:order-1 lg:col-span-5">
          <div className="relative mx-auto max-w-[27rem] lg:sticky lg:top-28">
            <div
              aria-hidden="true"
              className="absolute -bottom-5 -right-5 hidden h-full w-full rounded-[1.9rem] border border-gold/50 sm:block"
            />
            <div className="relative overflow-hidden rounded-[1.75rem] bg-mist shadow-card ring-1 ring-line">
              <img
                src={site.aboutImage}
                alt={site.aboutImageAlt}
                width="800"
                height="1000"
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] h-auto w-full object-cover"
              />
              <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/92 px-3.5 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-navy shadow-sm backdrop-blur-sm">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
                {about.imageBadge}
              </div>
            </div>

            <figure className="relative z-10 mx-4 -mt-12 rounded-2xl border border-line bg-white p-5 shadow-float sm:mx-6 sm:p-6">
              <Quote
                aria-hidden="true"
                className="absolute right-5 top-5 h-9 w-9 text-gold/25"
                strokeWidth={1.5}
              />
              <figcaption className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-gold-ink">
                <span aria-hidden="true" className="h-px w-6 bg-gold" />
                {about.philosophy.label}
              </figcaption>
              <blockquote className="mt-3 max-w-[92%] font-display text-[1.05rem] italic leading-7 text-navy">
                {about.philosophy.text}
              </blockquote>
            </figure>
          </div>
        </Reveal>

        {/* Biography */}
        <div className="order-1 lg:order-2 lg:col-span-7">
          <Reveal>
            <SectionHeading id="about-title" eyebrow={about.eyebrow} title={about.title} />
          </Reveal>

          <div className="mt-7 space-y-5 text-[0.975rem] leading-8 text-muted">
            {about.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {/* Professional information panel */}
          <Reveal delay={80}>
            <div className="mt-9 rounded-2xl border border-line bg-mist/70 p-5 sm:p-6">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-ink">
                Professional Snapshot
              </p>
              <dl className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                {about.info.map((item, index) => {
                  const spanLast =
                    index === about.info.length - 1 && about.info.length % 2 === 1
                      ? 'sm:col-span-2'
                      : ''
                  return (
                    <div key={item.label} className={spanLast}>
                      <dt className="flex items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-gold-ink shadow-sm ring-1 ring-line">
                          <Icon name={item.icon} className="h-4 w-4" />
                        </span>
                        <span>{item.label}</span>
                      </dt>
                      <dd className="mt-1 pl-12 text-sm font-semibold leading-6 text-navy">{item.value}</dd>
                    </div>
                  )
                })}
              </dl>
            </div>
          </Reveal>

          {/* Expertise chips */}
          <div className="mt-7">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-ink">
              {about.expertiseLabel}
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {about.expertise.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-navy/10 bg-white px-3.5 py-1.5 text-xs font-medium text-navy"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {about.quickLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-royal transition-colors hover:text-royal-dark"
              >
                {link.label}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
