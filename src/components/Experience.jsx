import { CheckCircle2, Clock, MapPin } from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import Reveal from './ui/Reveal'
import SectionHeading from './ui/SectionHeading'

const { experience } = lecturerData

export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="bg-white py-20 sm:py-24 lg:py-28">
      <div className="shell">
        <Reveal>
          <SectionHeading
            id="experience-title"
            eyebrow={experience.eyebrow}
            title={experience.title}
            description={experience.description}
          />
        </Reveal>

        <ol className="relative mt-12 space-y-6 before:absolute before:bottom-4 before:left-[0.6875rem] before:top-4 before:w-px before:bg-line sm:space-y-7 sm:before:left-[0.9375rem]">
          {experience.items.map((item, index) => (
            <li key={`${item.role}-${index}`} className="relative pl-9 sm:pl-14">
              <span
                aria-hidden="true"
                className="absolute left-0 top-7 grid h-6 w-6 place-items-center rounded-full border border-gold/50 bg-white shadow-sm sm:h-8 sm:w-8"
              >
                <span className="h-2 w-2 rounded-full bg-navy sm:h-2.5 sm:w-2.5" />
              </span>

              <Reveal delay={index * 60}>
                <article className="rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:border-navy/15 hover:shadow-lift sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span className="rounded-full bg-navy/[0.06] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-navy ring-1 ring-inset ring-navy/10">
                      {item.type}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
                      <Clock className="h-3.5 w-3.5 text-gold-ink" aria-hidden="true" />
                      {item.start} – {item.end}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-[1.4rem] font-semibold leading-snug text-navy">
                    {item.role}
                  </h3>

                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink/85">
                    <span className="font-medium">{item.institution}</span>
                    <span className="inline-flex items-center gap-1.5 text-muted">
                      <MapPin className="h-3.5 w-3.5 text-gold-ink" aria-hidden="true" />
                      {item.location}
                    </span>
                  </p>

                  <p className="mt-4 text-sm leading-7 text-muted">{item.description}</p>

                  {item.highlights?.length > 0 && (
                    <ul className="mt-5 space-y-2.5 border-t border-line pt-5">
                      {item.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-2.5 text-sm leading-6 text-ink/80">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink"
                            aria-hidden="true"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
