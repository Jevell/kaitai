'use client'

import { Check, FlaskConical, Server } from 'lucide-react'
import { useT } from '@/lib/store'
import { AppIcon } from '@/components/site/ui'

export function HeroVisual() {
  const { t } = useT()
  return (
    <figure className="relative" aria-label={t.visual.label}>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_60px_-30px_rgba(14,27,61,0.35)]">
        <div className="flex items-center justify-between border-b border-border bg-muted/60 px-4 py-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
          </div>
          <span className="font-mono text-xs text-muted-foreground">{t.visual.project}</span>
          <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
            {t.visual.label}
          </span>
        </div>

        <div className="flex flex-col gap-4 p-5">
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-border p-3">
              <AppIcon app="claude" className="size-9" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">{t.visual.task}</dt>
                <dd className="truncate text-sm font-medium">{t.visual.taskValue}</dd>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border p-3">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                <Server className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">{t.visual.host}</dt>
                <dd className="flex items-center gap-2 text-sm font-medium">
                  <span className="truncate">{t.visual.hostValue}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                    <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                    {t.visual.connected}
                  </span>
                </dd>
              </div>
            </div>
          </dl>

          <ol className="flex flex-col gap-2.5 rounded-xl bg-muted/60 p-4">
            {t.visual.steps.map((step) => (
              <li key={step} className="flex items-center gap-3 text-sm">
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-success/15 text-success">
                  <Check className="size-3" aria-hidden="true" />
                </span>
                <span className="text-foreground">{step}</span>
              </li>
            ))}
          </ol>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/25 bg-accent/60 p-3.5">
            <div className="flex items-center gap-2.5">
              <FlaskConical className="size-4 text-primary" aria-hidden="true" />
              <span className="font-mono text-sm text-foreground">
                24 / 24 <span className="text-muted-foreground">{t.visual.passed}</span>
              </span>
            </div>
            <span className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
              {t.visual.result}
            </span>
          </div>
        </div>
      </div>
    </figure>
  )
}
