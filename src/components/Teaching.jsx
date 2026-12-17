import { CheckCircle2 } from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import Icon from './ui/Icon'
import Reveal from './ui/Reveal'
import SectionHeading from './ui/SectionHeading'

const { teaching } = lecturerData

export default function Teaching() {
  return (
    <section
      id="teaching"
      aria-labelledby="teaching-title"
      className="border-y border-line bg-mist py-20 sm:py-24 lg:py-28"
    >
      <div className="shell">
        <Reveal>
          <SectionHeading
            id="teaching-title"
            eyebrow={teaching.eyebrow}
            title={teaching.title}
            description={teaching.description}
          />
        </Reveal>

        {/* Courses */}
        <div className="mt-12">
          <div className="flex items-center gap-5">
            <h3 className="font-display text-2xl font-semibold text-navy">{teaching.coursesLabel}</h3>
            <span aria-hidden="true" className="hidden h-px flex-1 bg-line sm:block" />
            <span className="hidden text-xs font-semibold uppercase tracking-[0.18em] text-muted sm:block">
              {teaching.courses.length} courses
            </span>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {teaching.courses.map((course, index) => (
              <Reveal key={`${course.code}-${index}`} delay={(index % 3) * 70} className="h-full">
                <article className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-navy/15 hover:shadow-lift">
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy text-gold transition-colors duration-300 group-hover:bg-navy-soft">
                      <Icon name={course.icon} className="h-[1.35rem] w-[1.35rem]" />
                    </span>
                    <span className="rounded-full bg-mist px-3 py-1 text-[0.7rem] font-semibold tracking-[0.08em] text-navy ring-1 ring-inset ring-line">
                      {course.code}
                    </span>
                  </div>

                  <p className="mt-5 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-gold-ink">
                    {course.level}
                  </p>
                  <h4 className="mt-2 font-display text-[1.25rem] font-semibold leading-snug text-navy">
                    {course.title}
                  </h4>
                  <p className="mt-3 text-sm leading-7 text-muted">{course.summary}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Methodology and mentorship */}
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {teaching.approach.map((block, index) => (
            <Reveal key={block.title} delay={index * 90} className="h-full">
              <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold-ink">
                    <Icon name={block.icon} className="h-[1.35rem] w-[1.35rem]" />
                  </span>
                  <div>
                    <h3 className="font-display text-[1.45rem] font-semibold text-navy">{block.title}</h3>
                    <p className="mt-1 text-sm text-muted">{block.description}</p>
                  </div>
                </div>

                <ul className="mt-6 space-y-3.5 border-t border-line pt-6">
                  {block.points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-[0.925rem] leading-7 text-ink/85">
                      <CheckCircle2 className="mt-1 h-[1.05rem] w-[1.05rem] shrink-0 text-gold-ink" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
