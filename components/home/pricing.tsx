'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Info } from 'lucide-react'
import { CLAUDE_PLANS, REGIONS, deviceTotal, type ClaudePlanId, type RegionId, type RentalTerm } from '@/lib/data'
import { actions, useStore, useT } from '@/lib/store'
import { AppIcon, btnPrimary } from '@/components/site/ui'
import { cn } from '@/lib/utils'
import { Reveal, SectionTitle } from './motion'

function useTween(target: number) {
  const [value, setValue] = useState(target)
  const current = useRef(target)

  useEffect(() => {
    const start = current.current
    if (start === target) return
    const startedAt = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - startedAt) / 450)
      const eased = 1 - Math.pow(1 - p, 3)
      current.current = Math.round(start + (target - start) * eased)
      setValue(current.current)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])

  return value
}

const usd = (n: number) => `$${n}`

function StepHead({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary">
        {n}
      </span>
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  )
}

function Radio({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn('flex size-4 shrink-0 items-center justify-center rounded-full border', on ? 'border-primary' : 'border-input')}
    >
      <span className={cn('size-2 rounded-full bg-primary transition-transform', on ? 'scale-100' : 'scale-0')} />
    </span>
  )
}

export function Pricing() {
  const { t, lang } = useT()
  const p = t.home.pricing
  const router = useRouter()
  const { region: stored } = useStore()

  const [selected, setSelected] = useState<RegionId>('jp')
  const [needMember, setNeedMember] = useState(false)
  const [plan, setPlan] = useState<ClaudePlanId>('pro')
  const [term, setTerm] = useState<RentalTerm>('month')

  useEffect(() => {
    if (stored && REGIONS.find((r) => r.id === stored)?.stock) setSelected(stored)
  }, [stored])

  const region = REGIONS.find((r) => r.id === selected) ?? REGIONS[0]
  const planInfo = CLAUDE_PLANS.find((x) => x.id === plan) ?? CLAUDE_PLANS[0]

  const device = deviceTotal(region.monthly, term)
  const member = needMember ? planInfo.monthly : 0
  const dueNow = useTween(region.stock ? device + member : 0)
  const termLabel = term === 'month' ? p.month : p.quarter

  function go() {
    if (!region.stock) return
    router.push(`/choose?region=${region.id}${needMember ? '&app=claude' : ''}`)
  }

  return (
    <section id="pricing" className="relative scroll-mt-24 border-y border-border bg-card py-24 md:py-32">
      <div className="mx-auto max-w-5xl px-4 md:px-6">
        <SectionTitle
          eyebrow={t.pricing.eyebrow}
          titleA={p.titleA}
          titleB={p.titleB}
          desc={t.pricing.deviceNote}
        />

        <Reveal className="mt-12">
          <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
            <div className="flex flex-col gap-8 rounded-[2rem] border border-border bg-background p-5 shadow-[0_40px_80px_-40px_rgb(36_83_224/0.35)] md:p-8">
              <div>
                <StepHead n={1} title={p.pick} />
                <div role="radiogroup" aria-label={p.pick} className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {REGIONS.map((r) => {
                    const on = r.id === selected
                    return (
                      <button
                        key={r.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        disabled={!r.stock}
                        onClick={() => {
                          setSelected(r.id)
                          actions.setRegion(r.id)
                        }}
                        className={cn(
                          'relative flex flex-col items-start gap-2 rounded-2xl border-2 bg-card p-4 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25',
                          on ? 'border-primary shadow-[0_12px_28px_-16px_rgb(36_83_224/0.6)]' : 'border-transparent ring-1 ring-border',
                          r.stock ? 'hover:-translate-y-0.5 hover:ring-primary/40' : 'cursor-not-allowed opacity-60',
                        )}
                      >
                        <span className="flex w-full items-center justify-between">
                          <span className="font-mono text-xs font-semibold text-muted-foreground">{r.code}</span>
                          <Radio on={on} />
                        </span>
                        <span className="font-semibold text-foreground">{r.name[lang]}</span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <span className="relative flex size-1.5">
                            {r.stock && (
                              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60 motion-reduce:animate-none" />
                            )}
                            <span className={cn('relative inline-flex size-1.5 rounded-full', r.stock ? 'bg-emerald-500' : 'bg-muted-foreground/40')} />
                          </span>
                          {r.stock ? t.pricing.available : t.pricing.soldOut}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <StepHead n={2} title={p.rentalQ} />
                <div role="radiogroup" aria-label={p.rentalQ} className="mt-4 grid grid-cols-2 gap-2.5">
                  {(['month', 'quarter'] as const).map((k) => {
                    const on = term === k
                    return (
                      <button
                        key={k}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setTerm(k)}
                        className={cn(
                          'flex items-center gap-3 rounded-2xl border-2 bg-card px-4 py-3.5 text-left text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25',
                          on ? 'border-primary' : 'border-transparent ring-1 ring-border hover:ring-primary/40',
                        )}
                      >
                        <Radio on={on} />
                        <span className="flex-1">{k === 'month' ? p.month : p.quarter}</span>
                        {k === 'quarter' && (
                          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                            {p.quarterSave}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <StepHead n={3} title={`${p.apps} · ${p.memberQ}`} hint={p.memberHint} />
                <div role="radiogroup" aria-label={p.memberQ} className="mt-4 grid grid-cols-2 gap-2.5">
                  {[
                    { value: true, label: p.memberYes },
                    { value: false, label: p.memberNo },
                  ].map((o) => {
                    const on = needMember === o.value
                    return (
                      <button
                        key={String(o.value)}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setNeedMember(o.value)}
                        className={cn(
                          'flex items-center gap-3 rounded-2xl border-2 bg-card px-4 py-3.5 text-left text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25',
                          on ? 'border-primary' : 'border-transparent ring-1 ring-border hover:ring-primary/40',
                        )}
                      >
                        <Radio on={on} />
                        {o.label}
                      </button>
                    )
                  })}
                </div>

                <div className={cn('grid transition-[grid-template-rows,opacity] duration-500 ease-out', needMember ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
                  <div className="-mx-2 -mb-6 overflow-hidden px-2 pb-6" aria-hidden={!needMember} inert={!needMember}>
                    <div className="mt-5 flex flex-col gap-4">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">{p.supported}</p>
                        <div className="mt-2 flex items-center gap-3 rounded-2xl bg-card p-3.5 ring-1 ring-primary/30">
                          <AppIcon app="claude" />
                          <p className="flex-1 font-semibold text-foreground">Claude</p>
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
                            <Check className="size-3" aria-hidden="true" />
                            {p.supportedTag}
                          </span>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-muted-foreground">{p.planQ}</p>
                        <div role="radiogroup" aria-label={p.planQ} className="mt-2 grid gap-2.5 sm:grid-cols-3">
                          {CLAUDE_PLANS.map((pl, i) => {
                            const on = pl.id === plan
                            return (
                              <button
                                key={pl.id}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                onClick={() => setPlan(pl.id)}
                                className={cn(
                                  'flex flex-col gap-1.5 rounded-2xl border-2 bg-card p-3.5 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25',
                                  on ? 'border-primary shadow-[0_12px_28px_-16px_rgb(36_83_224/0.6)]' : 'border-transparent ring-1 ring-border hover:-translate-y-0.5 hover:ring-primary/40',
                                )}
                              >
                                <span className="flex items-center justify-between">
                                  <span className="font-semibold text-foreground">{pl.name}</span>
                                  <Radio on={on} />
                                </span>
                                <span className="text-lg font-semibold tracking-tight text-foreground">
                                  {usd(pl.monthly)}
                                  <span className="ml-1 text-xs font-normal text-muted-foreground">{p.perMonthShort}</span>
                                </span>
                                <span className="text-xs leading-relaxed text-muted-foreground">{p.plans[i].desc}</span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {!needMember && <p className="mt-3 text-xs text-muted-foreground">{t.pricing.appNote}</p>}
              </div>
            </div>

            <aside
              aria-live="polite"
              className="relative flex h-fit flex-col gap-5 overflow-hidden rounded-[2rem] bg-foreground p-6 text-background md:p-8 lg:sticky lg:top-24"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/40 blur-3xl"
              />
              <p className="relative text-sm font-semibold text-background/70">{p.summary}</p>

              <dl className="relative flex flex-col gap-3 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-background/70">{p.lineDevice(region.name[lang], termLabel)}</dt>
                  <dd className="font-semibold tabular-nums">{region.stock ? usd(device) : '—'}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  {needMember ? (
                    <>
                      <dt className="text-background/70">
                        {p.lineMember(planInfo.name)}
                        <span className="block text-xs text-background/50">{p.billedMonthly}</span>
                      </dt>
                      <dd className="font-semibold tabular-nums">{usd(planInfo.monthly)}</dd>
                    </>
                  ) : (
                    <dt className="text-xs leading-relaxed text-background/50">{p.noMember}</dt>
                  )}
                </div>
              </dl>

              {needMember && (
                <div className="relative flex gap-2.5 rounded-2xl bg-background/10 p-3.5">
                  <Info className="mt-0.5 size-4 shrink-0 text-amber-300" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-background/70">
                    <span className="font-semibold text-background/90">{p.kycTitle}</span>
                    <span className="mt-0.5 block">{p.kycNote}</span>
                  </p>
                </div>
              )}

              <div className="relative border-t border-background/15 pt-5">
                <p className="text-xs text-background/60">{p.dueNow}</p>
                {region.stock ? (
                  <p className="mt-1 text-5xl font-semibold tracking-tight tabular-nums">{usd(dueNow)}</p>
                ) : (
                  <p className="mt-2 text-sm text-amber-300">{p.noStock}</p>
                )}
                {region.stock && needMember && term === 'quarter' && (
                  <p className="mt-2 text-xs text-background/60">{p.thenMonthly(usd(member))}</p>
                )}
              </div>

              <button
                type="button"
                onClick={go}
                disabled={!region.stock}
                className={cn(btnPrimary, 'relative h-12 w-full disabled:pointer-events-none disabled:opacity-50')}
              >
                {p.cta(region.name[lang])}
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <p className="relative text-center text-xs text-background/50">{p.note}</p>
            </aside>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
