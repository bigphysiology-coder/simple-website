import { Award, CalendarDays, MapPin, Presentation } from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import Icon from './ui/Icon'
import Reveal from './ui/Reveal'
import SectionHeading from './ui/SectionHeading'

const { qualifications } = lecturerData

export default function Qualifications() {
  return (
    <section
      id="qualifications"
      aria-labelledby="qualifications-title"
      className="border-y border-line bg-mist py-20 sm:py-24 lg:py-28"
    >
      <div className="shell">
        <Reveal>
          <SectionHeading
            id="qualifications-title"
            eyebrow={qualifications.eyebrow}
            title={qualifications.title}
            description={qualifications.description}
          />
        </Reveal>

        {/* Degrees */}
        <div className="mt-12">
          <div className="flex items-center gap-5">
            <h3 className="font-display text-2xl font-semibold text-navy">{qualifications.educationLabel}</h3>
            <span aria-hidden="true" className="hidden h-px flex-1 bg-line sm:block" />
          </div>

          {qualifications.education.length > 0 ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {qualifications.education.map((item, index) => (
                <Reveal key={item.degree} delay={index * 70} className="h-full">
                  <article className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-lift">
                    <div className="flex items-center justify-between gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy text-gold transition-colors duration-300 group-hover:bg-navy-soft">
                        <Icon name={item.icon} className="h-[1.35rem] w-[1.35rem]" />
                      </span>
                      <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-navy ring-1 ring-inset ring-line">
                        {item.year}
                      </span>
                    </div>

                    <h4 className="mt-6 font-display text-[1.3rem] font-semibold leading-snug text-navy">
                      {item.degree}
                    </h4>
                    <p className="mt-1.5 text-sm font-semibold text-gold-ink">{item.field}</p>

                    <div className="mt-4 space-y-1.5 text-sm text-ink/85">
                      <p className="font-medium">{item.institution}</p>
                      <p className="flex items-center gap-1.5 text-muted">
                        <MapPin className="h-3.5 w-3.5 text-gold-ink" aria-hidden="true" />
                        {item.location}
                      </p>
                    </div>

                    <div className="mt-auto pt-5">
                      <p className="border-t border-line pt-4 text-sm leading-7 text-muted">{item.details}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="mt-6 rounded-2xl border border-dashed border-navy/15 bg-white/70 p-6 text-sm leading-7 text-muted">
              Academic qualifications will be listed here once they are added.
            </p>
          )}
        </div>

        {/* Certifications and training */}
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <Reveal delay={60} className="h-full">
            <div className="h-full rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
              <div className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold-ink">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-[1.45rem] font-semibold text-navy">
                  {qualifications.certificationsLabel}
                </h3>
              </div>

              {qualifications.certifications.length > 0 ? (
                <ul className="mt-6">
                  {qualifications.certifications.map((item) => (
                    <li
                      key={item.name}
                      className="border-t border-line py-4 first:border-t-0 first:pt-1 last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <h4 className="text-[0.95rem] font-semibold leading-6 text-navy">{item.name}</h4>
                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-mist px-2.5 py-1 text-xs font-semibold text-muted ring-1 ring-inset ring-line">
                          <CalendarDays className="h-3 w-3" aria-hidden="true" />
                          {item.year}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted">{item.issuer}</p>
                      {item.details && <p className="mt-1.5 text-sm leading-6 text-muted">{item.details}</p>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-sm leading-7 text-muted">Professional certifications will be added here.</p>
              )}
            </div>
          </Reveal>

          <Reveal delay={120} className="h-full">
            <div className="h-full rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
              <div className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold-ink">
                  <Presentation className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-[1.45rem] font-semibold text-navy">
                  {qualifications.trainingLabel}
                </h3>
              </div>

              {qualifications.training.length > 0 ? (
                <ul className="mt-6">
                  {qualifications.training.map((item) => (
                    <li
                      key={item.name}
                      className="flex items-start justify-between gap-4 border-t border-line py-4 first:border-t-0 first:pt-1 last:pb-0"
                    >
                      <div>
                        <h4 className="text-[0.95rem] font-semibold leading-6 text-navy">{item.name}</h4>
                        <p className="mt-1 text-sm text-muted">{item.provider}</p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-mist px-2.5 py-1 text-xs font-semibold text-muted ring-1 ring-inset ring-line">
                        <CalendarDays className="h-3 w-3" aria-hidden="true" />
                        {item.year}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-sm leading-7 text-muted">Workshops and professional training will be added here.</p>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
