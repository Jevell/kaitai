'use client'

import { useEffect, useState } from 'react'
import { RadioTower, RotateCcw, Server, Smartphone } from 'lucide-react'
import { useT } from '@/lib/store'
import { AppIcon } from '@/components/site/ui'
import { LogoMark } from '@/components/site/logo'
import { cn } from '@/lib/utils'
import { Reveal, SectionTitle } from './motion'

const SIZE = 440
const C = SIZE / 2
const R = 176

function NodeIcon({ id, className }: { id: string; className?: string }) {
  if (id === 'claude') return <AppIcon app="claude" className={cn('size-full rounded-full text-sm', className)} />
  if (id === 'gemini') return <AppIcon app="gemini" className={cn('size-full rounded-full text-sm', className)} />
  const Icon = id === 'device' ? Smartphone : id === 'network' ? RadioTower : id === 'host' ? Server : RotateCcw
  return <Icon className={cn('size-5', className)} aria-hidden="true" />
}

export function Orbit() {
  const { t } = useT()
  const nodes = t.home.orbit.nodes
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => setActive((a) => (a + 1) % nodes.length), 3600)
    return () => window.clearInterval(id)
  }, [paused, nodes.length])

  const points = nodes.map((_, i) => {
    const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2
    return { x: C + R * Math.cos(angle), y: C + R * Math.sin(angle) }
  })
  const node = nodes[active]

  return (
    <section id="stack" className="relative scroll-mt-24 overflow-hidden border-y border-border bg-card py-24 md:py-32">
      <div aria-hidden="true" className="bg-dots pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative mx-auto max-w-6xl px-4 md:px-6">
        <SectionTitle
          eyebrow={t.home.orbit.eyebrow}
          titleA={t.home.orbit.titleA}
          titleB={t.home.orbit.titleB}
          desc={t.home.orbit.desc}
        />

        <div
          className="mt-14 grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-14"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <Reveal>
            <div className="relative mx-auto aspect-square w-full max-w-[440px]">
              <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 size-full" aria-hidden="true">
                <defs>
                  <radialGradient id="orbit-glow">
                    <stop offset="0%" stopColor="#2453e0" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#2453e0" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx={C} cy={C} r={130} fill="url(#orbit-glow)" />
                <circle cx={C} cy={C} r={R} fill="none" className="stroke-border" strokeWidth="1" />
                <g className="animate-orbit" style={{ transformOrigin: `${C}px ${C}px` }}>
                  <circle cx={C} cy={C} r={110} fill="none" className="stroke-primary/30" strokeWidth="1" strokeDasharray="2 7" />
                  <circle cx={C + 110} cy={C} r={3} className="fill-primary" />
                </g>
                {points.map((p, i) => (
                  <line
                    key={i}
                    x1={C}
                    y1={C}
                    x2={p.x}
                    y2={p.y}
                    strokeWidth={i === active ? 1.5 : 1}
                    className={cn(
                      'transition-all duration-500',
                      i === active ? 'stroke-primary animate-dash' : 'stroke-border',
                    )}
                    strokeDasharray={i === active ? '6 6' : undefined}
                  />
                ))}
              </svg>

              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <span className="absolute inset-0 rounded-2xl bg-primary/25 animate-ping-slow" aria-hidden="true" />
                <LogoMark className="relative size-16 drop-shadow-[0_10px_20px_rgb(14_27_61/0.3)]" />
              </div>

              <div role="tablist" aria-label={t.home.orbit.eyebrow} className="contents">
                {nodes.map((n, i) => (
                  <button
                    key={n.id}
                    type="button"
                    role="tab"
                    id={`orbit-tab-${n.id}`}
                    aria-selected={i === active}
                    aria-controls="orbit-panel"
                    onClick={() => setActive(i)}
                    className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                    style={{ left: `${(points[i].x / SIZE) * 100}%`, top: `${(points[i].y / SIZE) * 100}%` }}
                  >
                    <span
                      className={cn(
                        'flex size-14 items-center justify-center overflow-hidden rounded-full border bg-card transition-all duration-300 group-hover:scale-110',
                        i === active
                          ? 'scale-110 border-primary text-primary shadow-[0_0_0_6px_rgb(36_83_224/0.12)]'
                          : 'border-border text-foreground/70',
                      )}
                    >
                      <NodeIcon id={n.id} />
                    </span>
                    <span
                      className={cn(
                        'whitespace-nowrap text-xs font-medium transition-colors',
                        i === active ? 'text-foreground' : 'text-muted-foreground',
                      )}
                    >
                      {n.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div
              id="orbit-panel"
              role="tabpanel"
              aria-labelledby={`orbit-tab-${node.id}`}
              className="relative overflow-hidden rounded-3xl border border-border bg-background p-7 md:p-8"
            >
              <div key={node.id} className="animate-in fade-in slide-in-from-bottom-3 duration-500">
                <div className="flex items-center gap-4">
                  <span className="flex size-14 items-center justify-center overflow-hidden rounded-2xl bg-foreground text-background">
                    <NodeIcon id={node.id} className="rounded-2xl" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">{node.kicker}</p>
                    <h3 className="text-xl font-semibold text-foreground">{node.title}</h3>
                  </div>
                </div>
                <p className="mt-5 text-pretty leading-relaxed text-muted-foreground">{node.body}</p>
                <p className="mt-6 text-xs font-medium text-muted-foreground">{t.home.orbit.includes}</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {node.tags.map((tag) => (
                    <li key={tag} className="rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-8 flex gap-1.5" aria-hidden="true">
                {nodes.map((n, i) => (
                  <span key={n.id} className="h-1 flex-1 overflow-hidden rounded-full bg-border">
                    <span
                      key={i === active ? `${active}-${paused}` : undefined}
                      className={cn(
                        'block h-full rounded-full bg-primary',
                        i < active && 'w-full',
                        i > active && 'w-0',
                      )}
                      style={
                        i === active
                          ? paused
                            ? { width: '100%' }
                            : { animation: 'orbit-progress 3600ms linear forwards' }
                          : undefined
                      }
                    />
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
