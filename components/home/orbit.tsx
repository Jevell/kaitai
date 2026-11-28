'use client'

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Box, Cloud, Code2, FileText, Hash, NotebookText, RadioTower, RotateCcw, Server, Smartphone } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useT } from '@/lib/store'
import { AppIcon } from '@/components/site/ui'
import { LogoMark } from '@/components/site/logo'
import { cn } from '@/lib/utils'
import { Reveal, SectionTitle } from './motion'

const SIZE = 440
const C = SIZE / 2
const R = 176
const APP_RING = 100
const CYCLE_MS = 3600

type OrbitApp = { id: string; label: string; Icon: LucideIcon; tone: string }

const APPS: OrbitApp[] = [
  { id: 'github', label: 'GitHub', Icon: Code2, tone: 'bg-[#181c24] text-white' },
  { id: 'docs', label: 'Google Docs', Icon: FileText, tone: 'bg-[#3b6ff0] text-white' },
  { id: 'drive', label: 'Google Drive', Icon: Cloud, tone: 'bg-[#1e9e6a] text-white' },
  { id: 'dropbox', label: 'Dropbox', Icon: Box, tone: 'bg-[#0061fe] text-white' },
  { id: 'notion', label: 'Notion', Icon: NotebookText, tone: 'bg-white text-foreground' },
  { id: 'slack', label: 'Slack', Icon: Hash, tone: 'bg-[#7c3aed] text-white' },
]

const RELATED_APPS: Record<string, string[]> = {
  claude: ['github', 'notion'],
  gemini: ['docs', 'drive'],
  host: ['github', 'slack'],
  return: APPS.map((a) => a.id),
}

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
  const stageRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => setActive((a) => (a + 1) % nodes.length), CYCLE_MS)
    return () => window.clearInterval(id)
  }, [paused, nodes.length])

  const points = nodes.map((_, i) => {
    const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2
    return { x: C + R * Math.cos(angle), y: C + R * Math.sin(angle) }
  })
  const node = nodes[active]
  const activePoint = points[active]
  const related = RELATED_APPS[node.id] ?? []

  const onStageMove = (e: PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current
    const tilt = tiltRef.current
    if (!stage || !tilt) return
    const rect = stage.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    tilt.style.setProperty('--rx', `${(-py * 9).toFixed(2)}deg`)
    tilt.style.setProperty('--ry', `${(px * 9).toFixed(2)}deg`)
    tilt.style.setProperty('--gx', `${(px * 18).toFixed(1)}px`)
    tilt.style.setProperty('--gy', `${(py * 18).toFixed(1)}px`)
  }

  const onStageLeave = () => {
    const tilt = tiltRef.current
    if (!tilt) return
    tilt.style.setProperty('--rx', '0deg')
    tilt.style.setProperty('--ry', '0deg')
    tilt.style.setProperty('--gx', '0px')
    tilt.style.setProperty('--gy', '0px')
  }

  const onPanelMove = (e: PointerEvent<HTMLDivElement>) => {
    const panel = panelRef.current
    if (!panel) return
    const rect = panel.getBoundingClientRect()
    panel.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    panel.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  const onTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = (active + (e.key === 'ArrowRight' ? 1 : -1) + nodes.length) % nodes.length
    setActive(next)
    document.getElementById(`orbit-tab-${nodes[next].id}`)?.focus()
  }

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
            <div
              ref={stageRef}
              onPointerMove={onStageMove}
              onPointerLeave={onStageLeave}
              className="mx-auto w-full max-w-[440px]"
            >
              <div
                ref={tiltRef}
                className="relative aspect-square w-full transition-transform duration-300 ease-out will-change-transform"
                style={{ transform: 'perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))' }}
              >
                <div
                  aria-hidden="true"
                  className="animate-radar pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgb(36 83 224 / 0) 0deg, rgb(36 83 224 / 0.22) 70deg, rgb(36 83 224 / 0) 72deg)',
                    maskImage: 'radial-gradient(circle, transparent 16%, #000 62%)',
                    WebkitMaskImage: 'radial-gradient(circle, transparent 16%, #000 62%)',
                  }}
                />

                <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 size-full" aria-hidden="true">
                  <defs>
                    <radialGradient id="orbit-glow">
                      <stop offset="0%" stopColor="#2453e0" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#2453e0" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <circle cx={C} cy={C} r={130} fill="url(#orbit-glow)" />
                  <circle cx={C} cy={C} r={R} fill="none" className="stroke-border" strokeWidth="1" />
                  <circle
                    cx={C}
                    cy={C}
                    r={APP_RING}
                    fill="none"
                    className="stroke-primary/25"
                    strokeWidth="1"
                    strokeDasharray="2 6"
                  />
                  <g className="animate-orbit" style={{ transformOrigin: `${C}px ${C}px` }}>
                    <circle cx={C} cy={C} r={62} fill="none" className="stroke-primary/20" strokeWidth="1" />
                    <circle cx={C + 62} cy={C} r={3} className="fill-primary" />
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
                  <g key={active}>
                    {[0, 0.7].map((begin) => (
                      <circle key={begin} r="3.5" className="fill-primary" opacity="0">
                        <animate
                          attributeName="cx"
                          values={`${C};${activePoint.x}`}
                          dur="1.4s"
                          begin={`${begin}s`}
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="cy"
                          values={`${C};${activePoint.y}`}
                          dur="1.4s"
                          begin={`${begin}s`}
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          values="0;1;1;0"
                          keyTimes="0;0.15;0.85;1"
                          dur="1.4s"
                          begin={`${begin}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    ))}
                  </g>
                </svg>

                <div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 ease-out"
                  style={{ transform: 'translate(calc(-50% + var(--gx, 0px)), calc(-50% + var(--gy, 0px)))' }}
                >
                  <span className="absolute inset-0 rounded-2xl bg-primary/25 animate-ping-slow" aria-hidden="true" />
                  <span
                    className="absolute inset-0 rounded-2xl bg-primary/20 animate-ping-slow"
                    style={{ animationDelay: '1.2s' }}
                    aria-hidden="true"
                  />
                  <LogoMark className="relative size-16 drop-shadow-[0_10px_20px_rgb(14_27_61/0.3)]" />
                </div>

                <div
                  className="group/ring absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{ width: `${((APP_RING * 2) / SIZE) * 100}%` }}
                >
                  <div className="animate-ring-spin absolute inset-0 group-hover/ring:[animation-play-state:paused]">
                    {APPS.map((app, i) => {
                      const angle = (i / APPS.length) * Math.PI * 2 - Math.PI / 2
                      const highlighted = related.includes(app.id)
                      return (
                        <div
                          key={app.id}
                          className="group/app absolute -translate-x-1/2 -translate-y-1/2"
                          style={{ left: `${50 + 50 * Math.cos(angle)}%`, top: `${50 + 50 * Math.sin(angle)}%` }}
                        >
                          <div className="animate-ring-counter relative group-hover/ring:[animation-play-state:paused]">
                            <span
                              className={cn(
                                'flex size-9 items-center justify-center rounded-xl border border-border shadow-sm transition-all duration-500 group-hover/app:scale-125',
                                app.tone,
                                highlighted
                                  ? 'scale-125 border-primary shadow-[0_0_0_4px_rgb(36_83_224/0.16),0_8px_18px_rgb(36_83_224/0.25)]'
                                  : 'opacity-90',
                              )}
                            >
                              <app.Icon className="size-4" aria-hidden="true" />
                            </span>
                            <span
                              aria-hidden="true"
                              className={cn(
                                'absolute -right-0.5 -top-0.5 size-2 rounded-full bg-success ring-2 ring-card transition-opacity duration-500',
                                highlighted ? 'opacity-100' : 'opacity-0',
                              )}
                            >
                              <span
                                className="absolute inset-0 rounded-full bg-success animate-ping-slow"
                                style={{ animationDelay: `${i * 160}ms` }}
                              />
                            </span>
                            <span className="pointer-events-none absolute left-1/2 top-full z-20 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-0.5 text-[10px] font-medium text-background opacity-0 transition-opacity duration-200 group-hover/app:opacity-100">
                              {app.label}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div
                  role="tablist"
                  aria-label={t.home.orbit.eyebrow}
                  className="contents"
                  onKeyDown={onTabKeyDown}
                >
                  {nodes.map((n, i) => (
                    <button
                      key={n.id}
                      type="button"
                      role="tab"
                      id={`orbit-tab-${n.id}`}
                      aria-selected={i === active}
                      aria-controls="orbit-panel"
                      tabIndex={i === active ? 0 : -1}
                      onClick={() => setActive(i)}
                      onPointerEnter={(e) => {
                        if (e.pointerType === 'mouse') setActive(i)
                      }}
                      className="group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                      style={{ left: `${(points[i].x / SIZE) * 100}%`, top: `${(points[i].y / SIZE) * 100}%` }}
                    >
                      <span className="relative">
                        {i === active && (
                          <>
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 rounded-full border border-primary animate-ping-slow"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 rounded-full border border-primary/60 animate-ping-slow"
                              style={{ animationDelay: '0.9s' }}
                            />
                          </>
                        )}
                        <span
                          className={cn(
                            'relative flex size-14 items-center justify-center overflow-hidden rounded-full border bg-card transition-all duration-300 group-hover:scale-110',
                            i === active
                              ? 'scale-110 border-primary text-primary shadow-[0_0_0_6px_rgb(36_83_224/0.12),0_10px_24px_rgb(36_83_224/0.22)]'
                              : 'border-border text-foreground/70',
                          )}
                        >
                          <NodeIcon id={n.id} />
                        </span>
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

              <p className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <span className="relative flex size-1.5">
                  <span className="absolute inset-0 rounded-full bg-success animate-ping-slow" />
                  <span className="relative size-1.5 rounded-full bg-success" />
                </span>
                {t.home.orbit.appsHint}
              </p>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div
              ref={panelRef}
              onPointerMove={onPanelMove}
              id="orbit-panel"
              role="tabpanel"
              aria-labelledby={`orbit-tab-${node.id}`}
              className="group/panel relative overflow-hidden rounded-3xl border border-border bg-background p-7 transition-shadow duration-300 hover:shadow-[0_20px_50px_-20px_rgb(36_83_224/0.35)] md:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/panel:opacity-100"
                style={{
                  background:
                    'radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgb(36 83 224 / 0.09), transparent 70%)',
                }}
              />
              <div
                aria-hidden="true"
                className="animate-panel-scan pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-primary/10 to-transparent"
              />
              <div key={node.id} className="relative animate-in fade-in slide-in-from-bottom-3 duration-500">
                <div className="flex items-center gap-4">
                  <span className="relative flex size-14 items-center justify-center overflow-hidden rounded-2xl p-[2px]">
                    <span
                      aria-hidden="true"
                      className="animate-spin-border absolute -inset-4"
                      style={{ background: 'conic-gradient(from 0deg, transparent 0 65%, #2453e0 100%)' }}
                    />
                    <span className="relative flex size-full items-center justify-center overflow-hidden rounded-[0.85rem] bg-foreground text-background">
                      <NodeIcon id={node.id} className="rounded-[0.85rem]" />
                    </span>
                  </span>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">{node.kicker}</p>
                    <h3 className="text-xl font-semibold text-foreground">{node.title}</h3>
                  </div>
                </div>
                <p className="mt-5 text-pretty leading-relaxed text-muted-foreground">{node.body}</p>
                <p className="mt-6 text-xs font-medium text-muted-foreground">{t.home.orbit.includes}</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {node.tags.map((tag, i) => (
                    <li
                      key={tag}
                      className="animate-in fade-in zoom-in-90 slide-in-from-bottom-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground transition-colors duration-200 hover:border-primary/40 hover:text-primary"
                      style={{ animationDelay: `${150 + i * 90}ms`, animationFillMode: 'both' }}
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative mt-8 flex gap-1.5" aria-hidden="true">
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
                            : { animation: `orbit-progress ${CYCLE_MS}ms linear forwards` }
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
