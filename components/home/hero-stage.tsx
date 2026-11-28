'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Server, Signal, Wifi, BatteryFull, MousePointer2 } from 'lucide-react'
import { REGIONS } from '@/lib/data'
import { useT } from '@/lib/store'
import { AppIcon } from '@/components/site/ui'
import { cn } from '@/lib/utils'

const PHASE_COUNT = 7
const PHASE_MS = 1300

function layer(depth: number): React.CSSProperties {
  return {
    transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth}px), 0)`,
    transition: 'transform 300ms ease-out',
  }
}

export function HeroStage() {
  const { t, lang } = useT()
  const stageRef = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState(0)
  const [regionIdx, setRegionIdx] = useState(3)

  useEffect(() => {
    const id = window.setInterval(() => setPhase((p) => (p + 1) % PHASE_COUNT), PHASE_MS)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => setRegionIdx((i) => (i + 1) % REGIONS.length), 2600)
    return () => window.clearInterval(id)
  }, [])

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = stageRef.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3))
    el.style.setProperty('--py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3))
  }

  function onLeave() {
    stageRef.current?.style.setProperty('--px', '0')
    stageRef.current?.style.setProperty('--py', '0')
  }

  const s = t.home.stage
  const lines = s.terminal.slice(0, Math.min(phase, s.terminal.length))
  const activeStep = Math.min(Math.max(phase - 1, 0), s.phases.length - 1)
  const done = phase >= s.terminal.length
  const region = REGIONS[regionIdx]

  return (
    <div
      ref={stageRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative overflow-hidden rounded-[2rem] border border-border bg-card shadow-[0_30px_80px_-30px_rgb(14_27_61/0.25)]"
    >
      <div aria-hidden="true" className="bg-dots absolute inset-0 opacity-70" style={layer(-6)} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(36_83_224/0.16),transparent_65%)]"
      />

      <p className="sr-only">
        {s.terminal.join('. ')} {s.reply}
      </p>

      <div aria-hidden="true" className="relative flex flex-col items-center gap-8 px-5 py-8 md:block md:h-[640px] md:p-0">
        {/* region chip */}
        <div className="z-20 md:absolute md:left-1/2 md:top-5 md:-translate-x-1/2" style={layer(2)}>
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/90 px-4 py-2.5 shadow-sm backdrop-blur">
            <span className="relative flex size-2.5">
              <span className="absolute inset-0 rounded-full bg-success animate-ping-slow" />
              <span className="relative size-2.5 rounded-full bg-success" />
            </span>
            <div className="text-left">
              <p key={region.id} className="text-sm font-semibold text-foreground animate-in fade-in slide-in-from-bottom-1">
                {region.name[lang]} · <span className="font-mono">{region.code}</span>
              </p>
              <p className="font-mono text-[11px] text-muted-foreground">{s.device}</p>
            </div>
          </div>
        </div>

        {/* laptop */}
        <div className="hidden md:absolute md:left-[5%] md:top-[30%] md:block md:w-[27%]" style={layer(10)}>
          <div className="animate-float" style={{ animationDelay: '-2s' }}>
            <div className="rounded-xl border border-border bg-card p-3 shadow-lg">
              <div className="mb-2.5 flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-border" />
                <span className="size-2 rounded-full bg-border" />
                <span className="size-2 rounded-full bg-border" />
                <span className="ml-auto font-mono text-[10px] text-muted-foreground">session.ts</span>
              </div>
              <div className="flex flex-col gap-1.5 text-left">
                {[70, 45, 82, 38, 64, 52].map((w, i) => {
                  const edited = i === 2 && phase >= 3
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-3 font-mono text-[9px] text-muted-foreground/60">{i + 1}</span>
                      <span
                        className={cn(
                          'h-2 rounded-full transition-colors duration-500',
                          edited ? 'bg-success/70' : i === 2 && phase >= 2 ? 'bg-warning/60' : 'bg-secondary',
                        )}
                        style={{ width: `${w}%` }}
                      />
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="mx-auto h-2.5 w-[112%] -translate-x-[5%] rounded-b-xl border border-t-0 border-border bg-secondary" />
            <div className="mt-4 flex items-center justify-center gap-2 text-xs">
              <Server className="size-3.5 text-muted-foreground" />
              <span className="font-medium text-foreground">{s.host}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
                <span className="size-1.5 rounded-full bg-success" />
                {s.connected}
              </span>
            </div>
            <p className="mt-1 text-center font-mono text-[10px] text-muted-foreground">{s.hostPath}</p>
          </div>
        </div>

        {/* links */}
        <FlowLink className="md:left-[33%] md:w-[12%]" active={phase >= 1 && phase <= 3} />
        <FlowLink className="md:left-[55.5%] md:w-[11%]" active={phase >= 3} delay="-1.2s" />

        {/* phone */}
        <div className="md:absolute md:left-1/2 md:top-[18%] md:-translate-x-1/2" style={layer(10)}>
          <Phone phase={phase} done={done} />
        </div>

        {/* terminal */}
        <div className="w-full max-w-sm md:absolute md:right-[4%] md:top-[29%] md:w-[29%]" style={layer(22)}>
          <div className="animate-float" style={{ animationDelay: '-4s' }}>
            <div className="overflow-hidden rounded-xl bg-foreground text-left shadow-2xl">
              <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
                <span className="size-2 rounded-full bg-white/20" />
                <span className="size-2 rounded-full bg-white/20" />
                <span className="size-2 rounded-full bg-white/20" />
                <span className="ml-auto font-mono text-[10px] text-white/40">member-portal</span>
              </div>
              <div className="flex min-h-[150px] flex-col gap-1.5 p-3.5 font-mono text-[12px] leading-relaxed">
                {lines.map((line, i) => (
                  <p
                    key={i}
                    className={cn(
                      'animate-in fade-in slide-in-from-left-1',
                      line.startsWith('✓') ? 'text-emerald-400' : line.startsWith('$') ? 'text-white' : 'text-sky-300',
                    )}
                  >
                    {line}
                    {i === lines.length - 1 && !done && (
                      <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-white/70 animate-caret" />
                    )}
                  </p>
                ))}
                {lines.length === 0 && (
                  <p className="text-white/50">
                    $<span className="ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 bg-white/70 animate-caret" />
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* phases */}
        <div className="md:absolute z-20 md:bottom-5 md:left-1/2 md:-translate-x-1/2" style={layer(2)}>
          <ol className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-border bg-card/90 p-1.5 shadow-sm backdrop-blur">
            {s.phases.map((p, i) => {
              const complete = done || i < activeStep
              const current = !done && i === activeStep && phase > 0
              return (
                <li
                  key={p}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-500',
                    current && 'bg-foreground text-background',
                    complete && 'text-success',
                    !current && !complete && 'text-muted-foreground',
                  )}
                >
                  {complete ? (
                    <Check className="size-3.5" />
                  ) : (
                    <span className="font-mono text-[10px] opacity-70">{i + 1}</span>
                  )}
                  {p}
                </li>
              )
            })}
          </ol>
        </div>

        <div className="absolute bottom-7 right-6 hidden items-center gap-1.5 text-[11px] text-muted-foreground lg:flex">
          <MousePointer2 className="size-3.5" />
          {s.tilt}
        </div>
      </div>
    </div>
  )
}

function FlowLink({ className, active, delay }: { className?: string; active: boolean; delay?: string }) {
  return (
    <div
      className={cn(
        'absolute top-[52%] hidden h-0.5 transition-opacity duration-500 md:block',
        active ? 'opacity-100' : 'opacity-30',
        className,
      )}
    >
      <div className="flow-line h-full w-full rounded-full" />
      <span
        className="animate-travel absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_12px_2px_rgb(36_83_224/0.6)]"
        style={{ animationDelay: delay }}
      />
    </div>
  )
}

function Phone({ phase, done }: { phase: number; done: boolean }) {
  const { t } = useT()
  return (
    <div className="relative w-[220px] rounded-[2.4rem] border-[7px] border-foreground bg-foreground shadow-[0_30px_60px_-20px_rgb(14_27_61/0.5)]">
      <div className="absolute left-1/2 top-1.5 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-foreground" />
      <div className="flex h-[400px] flex-col overflow-hidden rounded-[1.9rem] bg-background text-left">
        <div className="flex items-center justify-between px-5 pb-1 pt-2.5 text-[10px] font-semibold text-foreground">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <Signal className="size-3" />
            <Wifi className="size-3" />
            <BatteryFull className="size-3.5" />
          </span>
        </div>
        <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-2.5">
          <AppIcon app="claude" className="size-7 rounded-lg text-xs" />
          <div>
            <p className="text-xs font-semibold text-foreground">Claude</p>
            <p className="text-[10px] text-muted-foreground">{t.home.stage.hostPath}</p>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2.5 p-3">
          <div className="ml-6 rounded-2xl rounded-br-md bg-primary px-3 py-2 text-[11px] leading-relaxed text-primary-foreground">
            {t.workflows.claude.example}
          </div>
          {phase >= 1 &&
            (done ? (
              <div className="mr-4 rounded-2xl rounded-bl-md border border-border bg-card px-3 py-2 text-[11px] leading-relaxed text-foreground animate-in fade-in slide-in-from-bottom-2">
                <p>{t.home.stage.reply}</p>
                <p className="mt-1.5 flex items-center gap-1 font-medium text-success">
                  <Check className="size-3" /> 24 / 24
                </p>
              </div>
            ) : (
              <div className="mr-10 flex items-center gap-2 rounded-2xl rounded-bl-md border border-border bg-card px-3 py-2 text-[11px] text-muted-foreground animate-in fade-in">
                <span className="flex gap-0.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="size-1 animate-bounce rounded-full bg-muted-foreground"
                      style={{ animationDelay: `${i * 120}ms` }}
                    />
                  ))}
                </span>
                {t.home.stage.thinking}
              </div>
            ))}
        </div>
        <div className="m-3 flex h-8 items-center rounded-full border border-border bg-card px-3 text-[10px] text-muted-foreground">
          {t.remote.input}
        </div>
      </div>
    </div>
  )
}
