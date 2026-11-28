'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowRight, Clock3 } from 'lucide-react'
import { REGIONS, type RegionId } from '@/lib/data'
import { actions, useStore, useT } from '@/lib/store'
import { btnPrimary } from '@/components/site/ui'
import { cn } from '@/lib/utils'
import { Reveal, SectionTitle } from './motion'

function useNow() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])
  return now
}

function formatTime(now: Date | null, tz: string, seconds = false) {
  if (!now) return '--:--'
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    second: seconds ? '2-digit' : undefined,
    hour12: false,
  }).format(now)
}

export function Regions() {
  const { t, lang } = useT()
  const router = useRouter()
  const { region: stored } = useStore()
  const [selected, setSelected] = useState<RegionId>('jp')
  const now = useNow()

  useEffect(() => {
    if (stored) setSelected(stored)
  }, [stored])

  const region = REGIONS.find((r) => r.id === selected) ?? REGIONS[0]

  function pick(id: RegionId) {
    setSelected(id)
    actions.setRegion(id)
  }

  return (
    <section id="regions" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 md:px-6 md:py-32">
      <SectionTitle
        eyebrow={t.regions.eyebrow}
        titleA={t.home.regions.titleA}
        titleB={t.home.regions.titleB}
        desc={t.regions.desc}
      />

      <div className="mt-14 grid gap-5 md:grid-cols-[1fr_1.15fr]">
        <Reveal>
          <div role="radiogroup" aria-label={t.choose.regionLabel} className="flex flex-col gap-2">
            {REGIONS.map((r) => {
              const on = r.id === selected
              return (
                <button
                  key={r.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => pick(r.id)}
                  className={cn(
                    'group flex items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-300',
                    on
                      ? 'border-primary bg-card shadow-[0_12px_30px_-16px_rgb(36_83_224/0.5)]'
                      : 'border-border bg-card/60 hover:translate-x-1 hover:border-primary/30 hover:bg-card',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-10 items-center justify-center rounded-xl font-mono text-sm font-semibold transition-colors',
                      on ? 'bg-foreground text-background' : 'bg-secondary text-foreground',
                    )}
                  >
                    {r.code}
                  </span>
                  <span className="flex-1 font-medium text-foreground">{r.name[lang]}</span>
                  <span className="font-mono text-sm tabular-nums text-muted-foreground">{formatTime(now, r.tz)}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-5 items-center justify-center rounded-full border transition-colors',
                      on ? 'border-primary' : 'border-input',
                    )}
                  >
                    <span className={cn('size-2.5 rounded-full bg-primary transition-transform', on ? 'scale-100' : 'scale-0')} />
                  </span>
                </button>
              )
            })}
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-foreground p-7 text-background md:p-9">
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-primary/40 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.15] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]" />

            <div key={region.id} className="relative flex flex-1 flex-col animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-background/60">{t.choose.regionLabel}</p>
                  <p className="mt-1 text-2xl font-semibold">{region.name[lang]}</p>
                </div>
                <span className="font-mono text-7xl font-semibold leading-none tracking-tighter text-background/90 md:text-8xl">
                  {region.code}
                </span>
              </div>

              <div className="mt-10 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="flex items-center gap-1.5 text-xs text-background/60">
                    <Clock3 className="size-3.5" aria-hidden="true" />
                    {t.home.regions.localTime}
                  </p>
                  <p className="mt-2 font-mono text-2xl tabular-nums">{formatTime(now, region.tz, true)}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-background/60">{t.home.regions.signal}</p>
                  <div className="mt-3 flex h-7 items-end gap-1" aria-hidden="true">
                    {[0.4, 0.6, 0.8, 1].map((h, i) => (
                      <span
                        key={i}
                        className="w-2 origin-bottom rounded-sm bg-emerald-400"
                        style={{
                          height: `${h * 100}%`,
                          animation: `signal-bar 1.6s ease-in-out ${i * 0.15}s infinite`,
                        }}
                      />
                    ))}
                    <span className="ml-2 self-center text-xs text-background/70">LTE</span>
                  </div>
                </div>
              </div>

              <ul className="mt-6 flex flex-wrap gap-2">
                {[t.choose.deviceValue, t.choose.networkValue(region.name[lang]), ...t.regions.features.map((f) => f.title)].map(
                  (tag) => (
                    <li key={tag} className="rounded-full border border-white/15 px-3 py-1 text-xs text-background/80">
                      {tag}
                    </li>
                  ),
                )}
              </ul>

              <button
                type="button"
                onClick={() => {
                  actions.setRegion(region.id)
                  router.push(`/choose?region=${region.id}`)
                }}
                className={cn(btnPrimary, 'mt-auto self-start bg-background text-foreground shadow-none hover:bg-background/90')}
                style={{ marginTop: '2rem' }}
              >
                {t.home.regions.choose}
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mt-24">
        <SectionTitle eyebrow={t.home.specs.eyebrow} titleA={t.home.specs.title} />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {t.home.specs.items.map((item, i) => (
            <li key={item.title}>
              <Reveal delay={(i % 3) * 90} className="h-full">
                <div className="group h-full rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-primary">0{i + 1}</span>
                    <h3 className="font-semibold text-foreground">{item.title}</h3>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
                  <span
                    aria-hidden="true"
                    className="mt-4 block h-px origin-left scale-x-0 bg-gradient-to-r from-primary to-transparent transition-transform duration-500 group-hover:scale-x-100"
                  />
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
