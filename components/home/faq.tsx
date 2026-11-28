'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Reveal, SectionTitle } from './motion'

export function Faq() {
  const { t } = useT()
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 py-24 md:px-6 md:py-32">
      <SectionTitle titleA={t.home.faq.title} />
      <Reveal className="mt-10">
        <ul className="divide-y divide-border border-y border-border">
          {t.help.faqs.map((f, i) => {
            const isOpen = open === i
            return (
              <li key={f.q}>
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex w-full items-center justify-between gap-6 py-5 text-left"
                  >
                    <span className="font-medium text-foreground transition-colors group-hover:text-primary md:text-lg">
                      {f.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                        isOpen ? 'rotate-45 border-foreground bg-foreground text-background' : 'border-border text-muted-foreground',
                      )}
                    >
                      <Plus className="size-4" />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  className={cn(
                    'grid transition-all duration-300 ease-out',
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="pb-5 pr-12 text-pretty leading-relaxed text-muted-foreground">{f.a}</p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </Reveal>
    </section>
  )
}
