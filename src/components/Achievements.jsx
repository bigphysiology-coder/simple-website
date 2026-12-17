import { Landmark } from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import Icon from './ui/Icon'
import Reveal from './ui/Reveal'
import SectionHeading from './ui/SectionHeading'

const { achievements } = lecturerData

export default function Achievements() {
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-title"
      className="bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="shell">
        <Reveal>
          <SectionHeading
            id="achievements-title"
            eyebrow={achievements.eyebrow}
            title={achievements.title}
            description={achievements.description}
          />
        </Reveal>

        {achievements.items.length > 0 ? (
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {achievements.items.map((item, index) => (
              <Reveal key={item.title} delay={(index % 3) * 70} className="h-full">
                <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-lift">
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold-ink transition-colors duration-300 group-hover:bg-navy group-hover:text-gold">
                      <Icon name={item.icon} className="h-[1.35rem] w-[1.35rem]" />
                    </span>
                    <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-navy ring-1 ring-inset ring-line">
                      {item.year}
                    </span>
                  </div>

                  <p className="mt-6 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-gold-ink">
                    {item.category}
                  </p>
                  <h3 className="mt-2 font-display text-[1.3rem] font-semibold leading-snug text-navy">
                    {item.title}
                  </h3>

                  <p className="mt-2 flex items-start gap-2 text-sm text-ink/80">
                    <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink" aria-hidden="true" />
                    <span>{item.organisation}</span>
                  </p>

                  <p className="mt-4 border-t border-line pt-4 text-sm leading-7 text-muted">{item.description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-2xl border border-dashed border-navy/15 bg-mist/60 p-6 text-sm leading-7 text-muted">
            Awards, grants, and academic leadership roles will be listed here once they are added.
          </p>
        )}
      </div>
    </section>
  )
}
