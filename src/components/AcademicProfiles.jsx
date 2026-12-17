import { ArrowUpRight, Landmark, Link2 } from 'lucide-react'
import { lecturerData } from '../data/lecturerData'
import Reveal from './ui/Reveal'
import SectionHeading from './ui/SectionHeading'

const { academicProfiles } = lecturerData
const configuredProfiles = academicProfiles.items.filter((item) => item.url && item.url.trim())

const markStyles = {
  googleScholar: { mark: 'GS', className: 'bg-royal text-white' },
  orcid: { mark: 'iD', className: 'bg-[#A6CE39] text-navy' },
  researchGate: { mark: 'RG', className: 'bg-[#0F766E] text-white' },
  linkedin: { mark: 'in', className: 'bg-[#0A66C2] text-white' },
  academia: { mark: 'A', className: 'bg-ink text-white' },
}

export default function AcademicProfiles() {
  return (
    <section id="profiles" aria-labelledby="profiles-title" className="bg-white pb-4 pt-16 sm:pt-20 lg:pb-6 lg:pt-24">
      <div className="shell">
        <Reveal>
          <div className="rounded-3xl border border-line bg-mist/70 p-6 sm:p-8 lg:p-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
              <div className="lg:col-span-5">
                <SectionHeading
                  id="profiles-title"
                  eyebrow={academicProfiles.eyebrow}
                  title={academicProfiles.title}
                  description={academicProfiles.description}
                />
              </div>

              <div className="lg:col-span-7">
                {configuredProfiles.length > 0 ? (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {configuredProfiles.map((profile) => {
                      const style = markStyles[profile.id] || {
                        mark: profile.name.charAt(0).toUpperCase(),
                        className: 'bg-navy text-gold-light',
                      }
                      return (
                        <li key={profile.id}>
                          <a
                            href={profile.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex h-full items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-royal/30 hover:shadow-lift"
                          >
                            <span
                              aria-hidden="true"
                              className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-bold tracking-tight ${style.className}`}
                            >
                              {style.mark}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-1.5 text-sm font-semibold text-navy">
                                {profile.name}
                                <ArrowUpRight
                                  className="h-3.5 w-3.5 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-royal"
                                  aria-hidden="true"
                                />
                              </span>
                              <span className="mt-0.5 block text-xs leading-5 text-muted">
                                {profile.description}
                              </span>
                              <span className="sr-only"> (opens in a new tab)</span>
                            </span>
                          </a>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-navy/15 bg-white/80 p-6 sm:flex-row sm:items-center">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy text-gold">
                      <Link2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="flex items-center gap-2 font-display text-[1.2rem] font-semibold text-navy">
                        <Landmark className="h-4 w-4 text-gold-ink" aria-hidden="true" />
                        {academicProfiles.emptyTitle}
                      </p>
                      <p className="mt-1.5 text-sm leading-7 text-muted">{academicProfiles.emptyText}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
