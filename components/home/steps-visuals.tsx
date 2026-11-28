'use client'

import { useEffect, useState } from 'react'
import { Check, LockKeyhole, MapPin, Plus, Sparkles, Terminal } from 'lucide-react'
import { cn } from '@/lib/utils'

const REGIONS = ['US', 'UK', 'DE', 'JP', 'MY']

type VisualProps = { active: boolean }

export function RegionVisual({ active }: VisualProps) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setIndex((v) => (v + 1) % REGIONS.length), 760)
    return () => clearInterval(id)
  }, [active])

  return (
    <div className="flex h-24 w-full flex-col items-center justify-between" aria-hidden="true">
      <div className="relative flex size-11 items-center justify-center">
        {active && (
          <>
            <span className="animate-ping-slow absolute inset-0 rounded-full border border-primary/40" />
            <span
              className="animate-ping-slow absolute inset-0 rounded-full border border-primary/30"
              style={{ animationDelay: '1.2s' }}
            />
          </>
        )}
        <span
          className={cn(
            'relative flex size-11 items-center justify-center rounded-full border bg-card transition-all duration-500',
            active
              ? 'border-primary/50 text-primary shadow-[0_0_24px_rgb(36_83_224/0.35)]'
              : 'border-border text-foreground/60',
          )}
        >
          <MapPin className="size-5" />
        </span>
      </div>
      <div className="flex gap-1.5">
        {REGIONS.map((region, i) => (
          <span
            key={region}
            className={cn(
              'rounded-md border px-1.5 py-0.5 font-mono text-[10px] transition-all duration-300',
              active && i === index
                ? '-translate-y-0.5 border-primary bg-primary text-primary-foreground shadow-[0_0_14px_rgb(36_83_224/0.5)]'
                : 'border-border text-muted-foreground',
            )}
          >
            {region}
          </span>
        ))}
      </div>
    </div>
  )
}

function AppDot({ letter, color, active, delay }: { letter: string; color: string; active: boolean; delay: number }) {
  return (
    <span className="relative">
      <span
        className={cn(
          'flex size-10 items-center justify-center rounded-full text-sm font-semibold text-white transition-all duration-500',
          active ? 'scale-105 shadow-[0_8px_20px_-6px_var(--dot)]' : 'opacity-80',
        )}
        style={{ backgroundColor: color, ['--dot' as string]: color }}
      >
        {letter}
      </span>
      {active && (
        <span
          className="animate-step-pop absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-success text-white ring-2 ring-card"
          style={{ animationDelay: `${delay}ms` }}
        >
          <Check className="size-2.5" strokeWidth={3} />
        </span>
      )}
    </span>
  )
}

export function AppsVisual({ active }: VisualProps) {
  return (
    <div className="flex h-24 w-full flex-col items-center justify-between" aria-hidden="true">
      <div className="flex items-center gap-3">
        <AppDot letter="C" color="#d97757" active={active} delay={500} />
        <AppDot letter="G" color="#2453e0" active={active} delay={1100} />
        <span
          className={cn(
            'flex size-10 items-center justify-center rounded-full border border-dashed transition-colors duration-500',
            active ? 'border-primary/50 text-primary' : 'border-border text-muted-foreground',
          )}
        >
          <Plus className="size-4" />
        </span>
      </div>
      <div className="relative flex h-6 w-40 items-center gap-2 overflow-hidden rounded-full border border-border bg-background px-2.5">
        {active && (
          <span
            className="animate-uc-progress absolute inset-0 origin-left bg-gradient-to-r from-primary/15 to-[#0ea5c6]/15"
            style={{ animationDuration: '1.8s', animationDelay: '0.2s' }}
          />
        )}
        <LockKeyhole className={cn('relative size-3 transition-colors', active ? 'text-primary' : 'text-muted-foreground')} />
        <span className="relative font-mono text-[10px] tracking-[0.25em] text-muted-foreground">
          {active ? '••••••••' : '········'}
        </span>
        {active && <span className="animate-caret relative h-3 w-px bg-primary" />}
      </div>
    </div>
  )
}

function Connector({ active, delay }: { active: boolean; delay: number }) {
  return (
    <span className="relative h-px w-7 bg-border">
      {active && (
        <span
          className="animate-uc-travel absolute top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_8px_rgb(36_83_224/0.8)]"
          style={{ animationDelay: `${delay}ms` }}
        />
      )}
    </span>
  )
}

export function WorkflowVisual({ active }: VisualProps) {
  return (
    <div className="flex h-24 w-full flex-col items-center justify-between" aria-hidden="true">
      <div className="flex items-center gap-1.5">
        <span
          className={cn(
            'flex size-10 items-center justify-center rounded-xl border bg-card transition-colors duration-500',
            active ? 'border-primary/40 text-primary' : 'border-border text-foreground/60',
          )}
        >
          <Terminal className="size-4" />
        </span>
        <Connector active={active} delay={0} />
        <span
          className={cn(
            'relative flex size-10 items-center justify-center rounded-xl border bg-card transition-all duration-500',
            active
              ? 'border-primary/50 text-primary shadow-[0_0_20px_rgb(36_83_224/0.3)]'
              : 'border-border text-foreground/60',
          )}
        >
          <Sparkles className={cn('size-4', active && 'animate-pulse')} />
        </span>
        <Connector active={active} delay={900} />
        <span
          className={cn(
            'flex size-10 items-center justify-center rounded-xl border bg-card transition-all duration-500',
            active ? 'border-success/50 bg-success/10 text-success' : 'border-border text-foreground/60',
          )}
          style={{ transitionDelay: active ? '1400ms' : '0ms' }}
        >
          <Check className="size-4" strokeWidth={2.5} />
        </span>
      </div>
      <div className="flex h-5 items-end gap-1">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <span
            key={i}
            className={cn(
              'block w-1 origin-bottom rounded-full transition-colors duration-500',
              active ? 'h-5 bg-primary/70' : 'h-2 bg-border',
            )}
            style={active ? { animation: 'signal-bar 1.1s ease-in-out infinite', animationDelay: `${i * 110}ms` } : undefined}
          />
        ))}
      </div>
    </div>
  )
}
