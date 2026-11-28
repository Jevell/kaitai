'use client'

import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Reveal, SectionTitle, useInView } from './motion'
import { AppsVisual, RegionVisual, WorkflowVisual } from './steps-visuals'

const VISUALS = [RegionVisual, AppsVisual, WorkflowVisual]
const INTERVAL = 4600

type Status = 'todo' | 'active' | 'done'

function StepBadge({ index, status }: { index: number; status: Status }) {
  return (
    <span className="relative flex size-12 items-center justify-center">
      {status === 'active' && <span className="animate-ping-slow absolute inset-0 rounded-2xl border border-primary/50" />}
      <span
        className={cn(
          'relative flex size-12 items-center justify-center rounded-2xl border font-mono text-sm font-semibold transition-all duration-500',
          status === 'done' && 'border-primary bg-primary text-primary-foreground',
          status === 'active' && 'border-primary/50 bg-card text-primary shadow-[0_0_28px_rgb(36_83_224/0.35)]',
          status === 'todo' && 'border-border bg-card text-muted-foreground',
        )}
      >
        {status === 'done' ? (
          <Check key="done" className="animate-step-pop size-5" strokeWidth={3} />
        ) : (
          <span>{index + 1}</span>
        )}
      </span>
    </span>
  )
}

function StepCard({
  index,
  total,
  title,
  body,
  status,
  paused,
  live,
  onSelect,
  onRelease,
}: {
  index: number
  total: number
  title: string
  body: string
  status: Status
  paused: boolean
  live: boolean
  onSelect: () => void
  onRelease: () => void
}) {
  const Visual = VISUALS[index]
  const isActive = status === 'active'

  const trackPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  return (
    <div
      tabIndex={0}
      onPointerEnter={onSelect}
      onPointerMove={trackPointer}
      onPointerLeave={onRelease}
      onFocus={onSelect}
      onBlur={onRelease}
      onClick={onSelect}
      className={cn(
        'group relative h-full cursor-default rounded-3xl bg-border p-px outline-none transition-all duration-500 focus-visible:ring-2 focus-visible:ring-primary/50',
        isActive && '-translate-y-1.5 shadow-[0_30px_70px_-28px_rgb(36_83_224/0.5)]',
      )}
    >
      {isActive && (
        <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-3xl">
          <span
            className="animate-spin-border absolute left-1/2 top-1/2 size-[220%] -translate-x-1/2 -translate-y-1/2"
            style={{ background: 'conic-gradient(from 0deg, transparent 0 62%, #2453e0 82%, #0ea5c6 100%)' }}
          />
        </span>
      )}

      <div className="relative flex h-full flex-col items-center overflow-hidden rounded-[calc(1.5rem-1px)] bg-card px-7 pb-10 pt-7 text-center">
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 transition-opacity duration-700',
            isActive ? 'opacity-100' : 'opacity-0',
          )}
          style={{
            backgroundImage: 'radial-gradient(rgb(36 83 224 / 0.16) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
            maskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, black, transparent 80%)',
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: 'radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgb(36 83 224 / 0.1), transparent 70%)',
          }}
        />
        {isActive && (
          <span
            aria-hidden="true"
            className="animate-step-scan pointer-events-none absolute inset-x-0 h-10 border-b border-primary/40 bg-gradient-to-b from-transparent to-primary/10"
          />
        )}

        <span className="absolute right-5 top-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
          <span
            className={cn(
              'size-1.5 rounded-full transition-colors duration-500',
              isActive ? 'animate-caret bg-success' : status === 'done' ? 'bg-primary' : 'bg-border',
            )}
          />
          {`0${index + 1}/0${total}`}
        </span>

        <div className="relative">
          <StepBadge index={index} status={status} />
        </div>

        <div className="relative mt-6 flex w-full justify-center">
          <Visual active={isActive && live} />
        </div>

        <h3 className="relative mt-5 text-lg font-semibold text-foreground">{title}</h3>
        <p className="relative mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{body}</p>

        {isActive && (
          <span
            aria-hidden="true"
            className="absolute inset-x-7 bottom-4 h-0.5 overflow-hidden rounded-full bg-primary/10"
          >
            <span
              key={paused ? 'paused' : 'running'}
              className={cn(
                'block h-full origin-left bg-gradient-to-r from-primary to-[#0ea5c6]',
                !paused && 'animate-uc-progress',
              )}
              style={paused ? undefined : { animationDuration: `${INTERVAL}ms` }}
            />
          </span>
        )}
      </div>
    </div>
  )
}

export function Steps() {
  const { t } = useT()
  const [sectionRef, inView] = useInView<HTMLDivElement>(0.3)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const items = t.steps.items
  const total = items.length

  useEffect(() => {
    if (!inView || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setTimeout(() => setActive((v) => (v + 1) % total), INTERVAL)
    return () => clearTimeout(id)
  }, [inView, paused, active, total])

  const fill = total > 1 ? (active / (total - 1)) * 100 : 0

  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 md:px-6 md:py-32">
      <SectionTitle eyebrow={t.home.how.eyebrow} titleA={t.home.how.titleA} titleB={t.home.how.titleB} desc={t.home.how.desc} />

      <div ref={sectionRef} className="relative mt-14">
        <div
          aria-hidden="true"
          className="absolute left-[16.6%] right-[16.6%] top-[52px] hidden h-px bg-border md:block"
        >
          <div className="flow-line absolute inset-x-0 -top-px h-0.5 opacity-30" />
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-[#0ea5c6] transition-[width] duration-[900ms] ease-out"
            style={{ width: inView ? `${fill}%` : '0%' }}
          >
            <span className="animate-uc-travel absolute top-1/2 size-2 -translate-y-1/2 rounded-full bg-[#0ea5c6] shadow-[0_0_12px_rgb(14_165_198/0.9)]" />
          </div>
        </div>

        <ol className="grid gap-4 md:grid-cols-3 md:gap-8">
          {items.map((item, i) => {
            const status: Status = i < active ? 'done' : i === active ? 'active' : 'todo'
            return (
              <li key={item.title} aria-current={status === 'active' ? 'step' : undefined}>
                <Reveal delay={i * 140} className="h-full">
                  <StepCard
                    index={i}
                    total={total}
                    title={item.title}
                    body={item.body}
                    status={status}
                    paused={paused}
                    live={inView}
                    onSelect={() => {
                      setActive(i)
                      setPaused(true)
                    }}
                    onRelease={() => setPaused(false)}
                  />
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
