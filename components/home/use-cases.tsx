'use client'

import { useEffect, useState } from 'react'
import { Cloud, CircleCheck, Code2, FileText, Laptop, Loader2, MessagesSquare, Monitor, type LucideIcon } from 'lucide-react'
import { useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Reveal, SectionTitle, useInView } from './motion'

const icons: Record<string, LucideIcon> = {
  code: Code2,
  write: FileText,
  research: MessagesSquare,
  media: Cloud,
  local: Laptop,
}

const AUTO_MS = 5000

export function UseCases() {
  const { t } = useT()
  const u = t.useCases
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const [ref, inView] = useInView<HTMLDivElement>(0.3)

  useEffect(() => {
    if (!auto || !inView) return
    const id = window.setTimeout(() => setActive((i) => (i + 1) % u.items.length), AUTO_MS)
    return () => window.clearTimeout(id)
  }, [active, auto, inView, u.items.length])

  const item = u.items[active]
  const Icon = icons[item.id] ?? Code2

  return (
    <section id="workflows" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 md:px-6 md:py-32">
      <SectionTitle eyebrow={u.eyebrow} titleA={u.title} desc={u.intro} />

      <div ref={ref} className="mt-14 grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Reveal>
          <div className="mb-3 grid grid-cols-[1fr_auto] px-4 text-xs font-medium text-muted-foreground">
            <span>{u.wantLabel}</span>
            <span>{u.howLabel}</span>
          </div>
          <div role="tablist" aria-orientation="vertical" aria-label={u.eyebrow} className="flex flex-col gap-2">
            {u.items.map((it, i) => {
              const ItIcon = icons[it.id] ?? Code2
              const selected = i === active
              return (
                <button
                  key={it.id}
                  type="button"
                  role="tab"
                  id={`uc-tab-${it.id}`}
                  aria-selected={selected}
                  aria-controls="uc-panel"
                  onClick={() => {
                    setActive(i)
                    setAuto(false)
                  }}
                  className={cn(
                    'group relative flex items-center gap-3 overflow-hidden rounded-2xl border px-4 py-3.5 text-left transition-all duration-300',
                    selected
                      ? 'border-primary/40 bg-card shadow-[0_10px_30px_-12px_rgba(37,99,235,0.35)]'
                      : 'border-border bg-card/60 hover:border-foreground/20 hover:bg-card',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-300',
                      selected ? 'bg-foreground text-background' : 'bg-secondary text-muted-foreground group-hover:text-foreground',
                    )}
                  >
                    <ItIcon className="size-4" aria-hidden="true" />
                  </span>
                  <span className={cn('flex-1 font-medium', selected ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground')}>
                    {it.title}
                  </span>
                  <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs text-muted-foreground">{it.source}</span>
                  {selected && auto && inView && (
                    <span
                      key={`bar-${active}`}
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary animate-uc-progress"
                      style={{ animationDuration: `${AUTO_MS}ms` }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div
            id="uc-panel"
            role="tabpanel"
            aria-labelledby={`uc-tab-${item.id}`}
            className="relative h-full overflow-hidden rounded-3xl border border-border bg-card p-6 md:p-8"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-dots opacity-60" />

            <div key={item.id} className="relative flex h-full flex-col animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex items-start justify-between gap-1 py-4 md:gap-2 md:py-6">
                <Node icon={Monitor} label="KaiTai" value={u.workstation} variant="workstation" />
                <Connector />
                <Node icon={Icon} label={u.connectVia} value={item.source} variant="source" workingLabel={u.working} />
                <Connector delay={900} />
                <Node
                  icon={CircleCheck}
                  label={u.resultLabel}
                  value={item.result}
                  variant="result"
                  appearDelay={1500}
                />
              </div>

              <h3 className="mt-4 text-balance text-2xl font-semibold tracking-tight text-foreground md:text-3xl">{item.title}</h3>
              <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">{item.body}</p>

              <ol className="mt-auto grid gap-2 pt-8 sm:grid-cols-3">
                {item.steps.map((step, i) => (
                  <li
                    key={step}
                    className="flex items-center gap-2.5 rounded-xl border border-border bg-background/80 px-3 py-2.5 text-sm text-foreground animate-in fade-in slide-in-from-bottom-1 fill-mode-both"
                    style={{ animationDelay: `${200 + i * 140}ms`, animationDuration: '450ms' }}
                  >
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-[11px] text-primary">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Connector({ delay = 0 }: { delay?: number }) {
  return (
    <div aria-hidden="true" className="relative mt-6 h-px min-w-4 flex-1 overflow-hidden">
      <span className="absolute inset-0 border-t border-dashed border-primary/40" />
      <span
        className="absolute top-1/2 size-2 -translate-y-1/2 rounded-full bg-primary animate-uc-travel"
        style={{ animationDelay: `${delay}ms` }}
      />
    </div>
  )
}

type NodeVariant = 'workstation' | 'source' | 'result'

function Node({
  icon: Icon,
  label,
  value,
  variant,
  workingLabel,
  appearDelay,
}: {
  icon: LucideIcon
  label: string
  value: string
  variant: NodeVariant
  workingLabel?: string
  appearDelay?: number
}) {
  const tile = {
    workstation: 'border-foreground bg-foreground text-background',
    source: 'border-primary/40 bg-background text-foreground',
    result: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600',
  }[variant]

  return (
    <div
      className={cn(
        'flex w-[5.5rem] shrink-0 flex-col items-center gap-2 text-center md:w-28',
        appearDelay !== undefined && 'animate-in fade-in zoom-in-90 duration-500 fill-mode-both',
      )}
      style={appearDelay !== undefined ? { animationDelay: `${appearDelay}ms` } : undefined}
    >
      <div className="relative">
        {variant === 'source' && (
          <span aria-hidden="true" className="absolute inset-0 rounded-2xl border-2 border-primary/40 animate-ping" />
        )}
        <span className={cn('relative flex size-12 items-center justify-center rounded-2xl border', tile)}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
        {variant === 'source' && (
          <span
            aria-hidden="true"
            className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm"
          >
            <Loader2 className="size-3 animate-spin" />
          </span>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p className="text-balance text-sm font-medium leading-snug text-foreground">{value}</p>
      </div>
      {variant === 'source' && workingLabel && (
        <p className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
          <span aria-hidden="true" className="flex items-center gap-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-1 rounded-full bg-primary animate-bounce"
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </span>
          {workingLabel}
        </p>
      )}
    </div>
  )
}
