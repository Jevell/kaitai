'use client'

import { AppWindow, MapPin, Workflow } from 'lucide-react'
import { useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Reveal, SectionTitle, useInView } from './motion'

const ICONS = [MapPin, AppWindow, Workflow]

export function Steps() {
  const { t } = useT()
  const [lineRef, inView] = useInView<HTMLDivElement>(0.3)

  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 md:px-6 md:py-32">
      <SectionTitle eyebrow={t.home.how.eyebrow} titleA={t.home.how.titleA} titleB={t.home.how.titleB} desc={t.home.how.desc} />

      <div ref={lineRef} className="relative mt-14">
        <div aria-hidden="true" className="absolute left-[16.6%] right-[16.6%] top-[38px] hidden h-px bg-border md:block">
          <div
            className={cn(
              'h-full origin-left bg-gradient-to-r from-primary to-[#0ea5c6] transition-transform duration-[1400ms] ease-out',
              inView ? 'scale-x-100' : 'scale-x-0',
            )}
          />
        </div>
        <ol className="grid gap-4 md:grid-cols-3 md:gap-5">
          {t.steps.items.map((item, i) => {
            const Icon = ICONS[i]
            return (
              <li key={item.title}>
                <Reveal delay={i * 140} className="h-full">
                  <div className="group relative flex h-full flex-col items-center rounded-3xl border border-border bg-card p-7 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_20px_50px_-20px_rgb(36_83_224/0.35)]">
                    <span
                      className={cn(
                        'relative flex size-12 items-center justify-center rounded-2xl border bg-card font-mono text-sm font-semibold transition-all duration-500',
                        inView ? 'border-primary/30 text-primary' : 'border-border text-muted-foreground',
                      )}
                      style={{ transitionDelay: `${i * 450}ms` }}
                    >
                      {i + 1}
                    </span>
                    <Icon
                      className="mt-6 size-6 text-foreground/70 transition-transform duration-300 group-hover:scale-110 group-hover:text-primary"
                      aria-hidden="true"
                    />
                    <h3 className="mt-4 text-lg font-semibold text-foreground">{item.title}</h3>
                    <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
