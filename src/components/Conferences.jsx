import { CalendarDays, Landmark, MapPin, UserRound, Users } from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import Icon from './ui/Icon'
import Reveal from './ui/Reveal'
import SectionHeading from './ui/SectionHeading'

const { conferences } = lecturerData

export default function Conferences() {
  return (
    <section
      id="conferences"
      aria-labelledby="conferences-title"
      className="border-y border-line bg-mist py-20 sm:py-24 lg:py-28"
    >
      <div className="shell">
        <Reveal>
          <SectionHeading
            id="conferences-title"
            eyebrow={conferences.eyebrow}
            title={conferences.title}
            description={conferences.description}
          />
        </Reveal>

        {/* Events */}
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {conferences.events.map((event, index) => (
            <Reveal key={event.title} delay={(index % 3) * 70} className="h-full">
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-navy/15 hover:shadow-lift">
                <div className="relative aspect-[16/10] overflow-hidden bg-navy">
                  {event.image ? (
                    <img
                      src={event.image}
                      alt={event.imageAlt || event.title}
                      width="640"
                      height="420"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                    />
                  ) : (
                    <div className="relative flex h-full w-full items-center justify-center">
                      <div aria-hidden="true" className="absolute inset-0 dot-grid-gold opacity-30" />
                      <div
                        aria-hidden="true"
                        className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-gold/30"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute -bottom-12 -left-8 h-36 w-36 rounded-full border border-white/10"
                      />
                      <span className="relative grid h-16 w-16 place-items-center rounded-2xl bg-white/10 text-gold-light ring-1 ring-inset ring-white/20">
                        <Icon name={event.icon || 'Presentation'} className="h-7 w-7" />
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-navy/[0.06] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy ring-1 ring-inset ring-navy/10">
                      {event.type}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
                      <CalendarDays className="h-3.5 w-3.5 text-gold-ink" aria-hidden="true" />
                      {event.date}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-[1.3rem] font-semibold leading-snug text-navy">
                    {event.title}
                  </h3>

                  <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-ink/85">
                    <Landmark className="mt-1 h-4 w-4 shrink-0 text-gold-ink" aria-hidden="true" />
                    <span>{event.event}</span>
                  </p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <UserRound className="h-3.5 w-3.5 text-gold-ink" aria-hidden="true" />
                      {event.role}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-gold-ink" aria-hidden="true" />
                      {event.location}
                    </span>
                  </p>

                  <p className="mt-4 border-t border-line pt-4 text-sm leading-7 text-muted">
                    {event.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Memberships */}
        {conferences.memberships.length > 0 && (
          <Reveal delay={80}>
            <div className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
              <div className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-gold">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-2xl font-semibold text-navy">{conferences.membershipsLabel}</h3>
              </div>

              <ul className="mt-6 grid gap-5 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-3">
                {conferences.memberships.map((membership) => (
                  <li key={membership.name} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold ring-4 ring-gold/15"
                    />
                    <div>
                      <p className="text-[0.95rem] font-semibold leading-6 text-navy">{membership.name}</p>
                      <p className="mt-1 text-sm text-muted">
                        {membership.role} <span className="mx-1 text-line">•</span> Since {membership.since}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
