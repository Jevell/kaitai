'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { APP_IDS, APP_NAMES, REGIONS, type RegionId } from '@/lib/data'
import { actions, useStore, useT } from '@/lib/store'
import { AppIcon, btnPrimary } from '@/components/site/ui'
import { cn } from '@/lib/utils'
import { Reveal, SectionTitle } from './motion'

export function Pricing() {
  const { t, lang } = useT()
  const router = useRouter()
  const { region: stored } = useStore()
  const [selected, setSelected] = useState<RegionId>('jp')

  useEffect(() => {
    if (stored) setSelected(stored)
  }, [stored])

  const region = REGIONS.find((r) => r.id === selected) ?? REGIONS[0]

  return (
    <section id="pricing" className="relative scroll-mt-24 border-y border-border bg-card py-24 md:py-32">
      <div className="mx-auto max-w-4xl px-4 md:px-6">
        <SectionTitle
          eyebrow={t.pricing.eyebrow}
          titleA={t.home.pricing.titleA}
          titleB={t.home.pricing.titleB}
          desc={t.pricing.deviceNote}
        />

        <Reveal className="mt-12">
          <div className="relative rounded-[2rem] border border-border bg-background p-5 shadow-[0_40px_80px_-40px_rgb(36_83_224/0.45)] md:p-8">
            <p className="text-sm font-semibold text-foreground">{t.home.pricing.pick}</p>
            <div role="radiogroup" aria-label={t.home.pricing.pick} className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
              {REGIONS.map((r) => {
                const on = r.id === selected
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      setSelected(r.id)
                      actions.setRegion(r.id)
                    }}
                    className={cn(
                      'relative flex flex-col items-start gap-3 rounded-2xl border-2 bg-card p-4 text-left transition-all duration-300',
                      on ? 'border-primary' : 'border-transparent ring-1 ring-border hover:ring-primary/40',
                    )}
                  >
                    <span className="flex w-full items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-muted-foreground">{r.code}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'flex size-4 items-center justify-center rounded-full border',
                          on ? 'border-primary' : 'border-input',
                        )}
                      >
                        <span className={cn('size-2 rounded-full bg-primary transition-transform', on ? 'scale-100' : 'scale-0')} />
                      </span>
                    </span>
                    <span className="font-semibold text-foreground">{r.name[lang]}</span>
                    <span className="rounded-md border border-dashed border-input px-2 py-0.5 text-[11px] text-muted-foreground">
                      {t.pricing.blank}
                    </span>
                  </button>
                )
              })}
            </div>

            <p className="mt-8 text-sm font-semibold text-foreground">{t.home.pricing.apps}</p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {APP_IDS.map((id) => (
                <div key={id} className="flex items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
                  <AppIcon app={id} />
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">{APP_NAMES[id]}</p>
                    <p className="text-xs text-muted-foreground">{t.pricing.appPrice}</p>
                  </div>
                  <span className="rounded-md border border-dashed border-input px-2 py-0.5 text-[11px] text-muted-foreground">
                    {t.pricing.blank}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">{t.pricing.appNote}</p>

            <button
              type="button"
              onClick={() => router.push(`/choose?region=${region.id}`)}
              className={cn(btnPrimary, 'mt-6 h-12 w-full')}
            >
              {t.home.pricing.cta(region.name[lang])}
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
