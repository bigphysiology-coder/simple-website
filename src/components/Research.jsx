import { ArrowRight, Check, FlaskConical, Handshake } from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import Icon from './ui/Icon'
import Reveal from './ui/Reveal'
import SectionHeading from './ui/SectionHeading'

const { research } = lecturerData

export default function Research() {
  return (
    <section id="research" aria-labelledby="research-title" className="bg-white py-20 sm:py-24 lg:py-28">
      <div className="shell">
        <Reveal>
          <SectionHeading
            id="research-title"
            eyebrow={research.eyebrow}
            title={research.title}
            description={research.description}
          />
        </Reveal>

        {/* Primary research areas */}
        <div className="mt-12">
          <div className="flex items-center gap-5">
            <h3 className="font-display text-2xl font-semibold text-navy">{research.areasLabel}</h3>
            <span aria-hidden="true" className="hidden h-px flex-1 bg-line sm:block" />
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {research.areas.map((area, index) => (
              <Reveal key={area.title} delay={index * 70} className="h-full">
                <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-lift">
                  <span
                    aria-hidden="true"
                    className="absolute right-5 top-5 font-display text-[2rem] font-semibold leading-none text-navy/55"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-mist text-navy ring-1 ring-inset ring-line transition-colors duration-300 group-hover:bg-navy group-hover:text-gold">
                    <Icon name={area.icon} className="h-[1.35rem] w-[1.35rem]" />
                  </span>
                  <h4 className="mt-6 pr-8 font-display text-[1.2rem] font-semibold leading-snug text-navy">
                    {area.title}
                  </h4>
                  <p className="mt-3 text-sm leading-7 text-muted">{area.description}</p>
                  <span aria-hidden="true" className="mt-auto block pt-6">
                    <span className="block h-px w-9 bg-gold transition-all duration-300 group-hover:w-16" />
                  </span>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Projects and collaboration */}
        <div className="mt-8 grid gap-5 lg:grid-cols-12">
          <Reveal className="lg:col-span-7" delay={60}>
            <div className="h-full rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
              <div className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mist text-navy ring-1 ring-inset ring-line">
                  <FlaskConical className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-2xl font-semibold text-navy">{research.projectsLabel}</h3>
              </div>

              <ol className="mt-6">
                {research.projects.map((project) => (
                  <li key={project.title} className="border-t border-line py-5 first:border-t-0 first:pt-1 last:pb-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-gold-ink">
                        {project.status}
                      </span>
                      <span className="text-xs font-medium text-muted">{project.period}</span>
                    </div>
                    <h4 className="mt-3 font-display text-[1.2rem] font-semibold leading-snug text-navy">
                      {project.title}
                    </h4>
                    <p className="mt-2 text-sm leading-7 text-muted">{project.description}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={140}>
            <div className="on-dark relative flex h-full flex-col overflow-hidden rounded-2xl bg-navy p-6 text-white shadow-float sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full border border-gold/25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full border border-gold/20"
              />

              <div className="relative flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-gold ring-1 ring-inset ring-white/15">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-2xl font-semibold text-white">{research.objectivesLabel}</h3>
              </div>

              <ul className="relative mt-6 space-y-3.5">
                {research.objectives.map((objective) => (
                  <li key={objective} className="flex items-start gap-3 text-[0.925rem] leading-7 text-white/85">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                    />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>

              <div className="relative mt-7 border-t border-white/12 pt-6">
                <div className="flex items-center gap-2 text-gold-light">
                  <Handshake className="h-4 w-4" aria-hidden="true" />
                  <h4 className="text-[0.68rem] font-semibold uppercase tracking-[0.2em]">
                    {research.collaboration.title}
                  </h4>
                </div>
                <p className="mt-3 text-[0.925rem] leading-7 text-white/80">{research.collaboration.text}</p>
              </div>

              <a
                href="#contact"
                className="relative mt-7 inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-xl bg-gold px-5 text-sm font-semibold text-navy transition-colors duration-200 hover:bg-gold-light"
              >
                {research.collaboration.cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
