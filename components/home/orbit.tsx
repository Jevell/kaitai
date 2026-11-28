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

const W = 520
const H = 380
const HUB_X = W / 2
const HUB_Y = H / 2
const PILL_EDGE = 156
const HUB_EDGE = 50
const ROW_Y = [H * 0.16, H * 0.5, H * 0.84]
const CYCLE_MS = 4200

type Slot = { side: 'left' | 'right'; row: number }

const SLOTS: Record<string, Slot> = {
  device: { side: 'left', row: 0 },
  network: { side: 'left', row: 1 },
  return: { side: 'left', row: 2 },
  claude: { side: 'right', row: 0 },
  gemini: { side: 'right', row: 1 },
  host: { side: 'right', row: 2 },
}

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
  gemini: ['docs', 'drive', 'dropbox'],
  host: ['github', 'slack'],
  return: APPS.map((a) => a.id),
}

function pathFor(id: string) {
  const slot = SLOTS[id]
  const y = ROW_Y[slot.row]
  if (slot.side === 'left') {
    const x1 = HUB_X - HUB_EDGE - 2
    return `M${PILL_EDGE},${y} C${PILL_EDGE + 30},${y} ${x1 - 30},${HUB_Y} ${x1},${HUB_Y}`
  }
  const x0 = HUB_X + HUB_EDGE + 2
  return `M${x0},${HUB_Y} C${x0 + 30},${HUB_Y} ${W - PILL_EDGE - 30},${y} ${W - PILL_EDGE},${y}`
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
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => setActive((a) => (a + 1) % nodes.length), CYCLE_MS)
    return () => window.clearInterval(id)
  }, [paused, nodes.length])

  const node = nodes[active]
  const activeSlot = SLOTS[node.id]
  const related = RELATED_APPS[node.id] ?? []
  const hubShift = {
    x: activeSlot.side === 'left' ? -6 : 6,
    y: (activeSlot.row - 1) * 6,
  }

  const onPanelMove = (e: PointerEvent<HTMLDivElement>) => {
    const panel = panelRef.current
    if (!panel) return
    const rect = panel.getBoundingClientRect()
    panel.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    panel.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  const onTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1
    const next = (active + dir + nodes.length) % nodes.length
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
          className="mt-14 grid items-center gap-10 md:grid-cols-[1.15fr_1fr] md:gap-12"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <Reveal>
            <div className="mx-auto w-full max-w-[520px]">
              <div className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
                <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full" aria-hidden="true">
                  <defs>
                    <radialGradient id="hub-glow">
                      <stop offset="0%" stopColor="#2453e0" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#2453e0" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <circle cx={HUB_X} cy={HUB_Y} r={120} fill="url(#hub-glow)" />
                  <circle
                    cx={HUB_X}
                    cy={HUB_Y}
                    r={84}
                    fill="none"
                    className="stroke-primary/20"
                    strokeWidth="1"
                    strokeDasharray="2 6"
                  />

                  {nodes.map((n, i) => {
                    const d = pathFor(n.id)
                    const isActive = i === active
                    return (
                      <g key={n.id}>
                        <path
                          d={d}
                          fill="none"
                          strokeWidth={isActive ? 1.75 : 1}
                          strokeDasharray={isActive ? '5 5' : undefined}
                          className={cn(
                            'transition-all duration-500',
                            isActive ? 'stroke-primary animate-dash' : 'stroke-border',
                          )}
                        />
                      </g>
                    )
                  })}

                  <g key={node.id}>
                    {[0, 0.55, 1.1].map((begin) => (
                      <circle key={begin} r="3.5" className="fill-primary" opacity="0">
                        <animateMotion path={pathFor(node.id)} dur="1.65s" begin={`${begin}s`} repeatCount="indefinite" />
                        <animate
                          attributeName="opacity"
                          values="0;1;1;0"
                          keyTimes="0;0.15;0.85;1"
                          dur="1.65s"
                          begin={`${begin}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    ))}
                  </g>
                </svg>

                <div
                  className="absolute left-1/2 top-1/2 aspect-square w-[19%] transition-transform duration-500 ease-out"
                  style={{ transform: `translate(calc(-50% + ${hubShift.x}px), calc(-50% + ${hubShift.y}px))` }}
                >
                  <span aria-hidden="true" className="absolute inset-0 rounded-[28%] bg-primary/25 animate-ping-slow" />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[28%] bg-primary/15 animate-ping-slow"
                    style={{ animationDelay: '1.2s' }}
                  />
                  <span className="relative block size-full overflow-hidden rounded-[28%] p-[2px] shadow-[0_14px_30px_-10px_rgb(14_27_61/0.45)]">
                    <span
                      aria-hidden="true"
                      className="animate-spin-border absolute -inset-6"
                      style={{ background: 'conic-gradient(from 0deg, transparent 0 60%, #2453e0 100%)' }}
                    />
                    <LogoMark className="relative size-full" />
                  </span>
                  <span className="absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.18em] text-muted-foreground">
                    KAITAI
                  </span>
                </div>

                <div role="tablist" aria-label={t.home.orbit.eyebrow} className="contents" onKeyDown={onTabKeyDown}>
                  {nodes.map((n, i) => {
                    const slot = SLOTS[n.id]
                    const isActive = i === active
                    const brand = n.id === 'claude' || n.id === 'gemini'
                    return (
                      <button
                        key={n.id}
                        type="button"
                        role="tab"
                        id={`orbit-tab-${n.id}`}
                        aria-selected={isActive}
                        aria-controls="orbit-panel"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => setActive(i)}
                        onPointerEnter={(e) => {
                          if (e.pointerType === 'mouse') setActive(i)
                        }}
                        className={cn(
                          'group absolute z-10 flex w-[30%] -translate-y-1/2 items-center gap-2 rounded-full border bg-card p-1.5 text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
                          slot.side === 'left' ? 'left-0 pr-3' : 'right-0 pr-3',
                          isActive
                            ? 'border-primary shadow-[0_0_0_5px_rgb(36_83_224/0.1),0_12px_28px_-12px_rgb(36_83_224/0.5)]'
                            : 'border-border hover:-translate-y-[calc(50%+2px)] hover:border-primary/40 hover:shadow-md',
                        )}
                        style={{ top: `${(ROW_Y[slot.row] / H) * 100}%` }}
                      >
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-full border border-primary animate-ping-slow"
                          />
                        )}
                        <span
                          className={cn(
                            'relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full transition-colors duration-300',
                            brand
                              ? ''
                              : isActive
                                ? 'bg-foreground text-background'
                                : 'bg-background text-foreground/70 group-hover:text-primary',
                          )}
                        >
                          <NodeIcon id={n.id} className="size-[1.1rem]" />
                        </span>
                        <span
                          className={cn(
                            'min-w-0 text-[11px] font-medium leading-tight transition-colors sm:text-xs',
                            isActive ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground',
                          )}
                        >
                          {n.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            'absolute top-1/2 size-2 -translate-y-1/2 rounded-full ring-2 ring-card transition-colors duration-500',
                            slot.side === 'left' ? '-right-1' : '-left-1',
                            isActive ? 'bg-primary' : 'bg-border',
                          )}
                        />
                      </button>
                    )
                  })}
                </div>
              </div>

              <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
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

                {related.length > 0 && (
                  <div className="mt-6">
                    <p className="text-xs font-medium text-muted-foreground">{t.home.orbit.appsLabel}</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {related.map((id, i) => {
                        const app = APPS.find((a) => a.id === id)
                        if (!app) return null
                        return (
                          <li
                            key={id}
                            className="group/app animate-in fade-in zoom-in-75 relative"
                            style={{ animationDelay: `${300 + i * 70}ms`, animationFillMode: 'both' }}
                          >
                            <span
                              className={cn(
                                'flex size-9 items-center justify-center rounded-xl border border-border shadow-sm transition-transform duration-200 group-hover/app:-translate-y-0.5 group-hover/app:scale-110',
                                app.tone,
                              )}
                            >
                              <app.Icon className="size-4" aria-hidden="true" />
                            </span>
                            <span className="sr-only">{app.label}</span>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute left-1/2 top-full z-20 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-0.5 text-[10px] font-medium text-background opacity-0 transition-opacity duration-200 group-hover/app:opacity-100"
                            >
                              {app.label}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}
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
