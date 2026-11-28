'use client'

import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { APP_IDS, APP_NAMES, type AppId } from '@/lib/data'
import { actions, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { AppIcon, btnPrimary } from '@/components/site/ui'
import { SectionHeading } from './section-heading'

export function Workflows() {
  const { t } = useT()
  const { preferredApp } = useStore()
  const router = useRouter()
  const active: AppId = preferredApp
  const copy = t.workflows[active]

  function configure() {
    actions.setPreferredApp(active)
    router.push(`/choose?app=${active}`)
  }

  return (
    <section id="workflows" className="scroll-mt-20 border-y border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-20 md:px-6">
        <SectionHeading eyebrow={t.workflows.eyebrow} title={t.workflows.title} desc={t.workflows.intro} />

        <div
          role="tablist"
          aria-label={t.workflows.title}
          className="mb-8 inline-flex rounded-xl border border-border bg-muted p-1"
        >
          {APP_IDS.map((app) => (
            <button
              key={app}
              id={`tab-${app}`}
              role="tab"
              type="button"
              aria-selected={active === app}
              aria-controls="workflow-panel"
              onClick={() => actions.setPreferredApp(app)}
              className={cn(
                'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition',
                active === app ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <AppIcon app={app} className="size-5 rounded-md text-[11px]" />
              {t.workflows[app].tab}
            </button>
          ))}
        </div>

        <div
          id="workflow-panel"
          role="tabpanel"
          aria-labelledby={`tab-${active}`}
          className="grid gap-6 lg:grid-cols-[1.2fr_1fr]"
        >
          <div className="flex flex-col gap-6 rounded-2xl border border-border bg-background p-6 md:p-8">
            <div className="flex items-center gap-3">
              <AppIcon app={active} />
              <h3 className="text-xl font-semibold tracking-tight md:text-2xl">{copy.title}</h3>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium uppercase tracking-wider text-primary">{t.workflows.sceneLabel}</p>
              <p className="leading-relaxed text-muted-foreground">{copy.scene}</p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium uppercase tracking-wider text-primary">{t.workflows.exampleLabel}</p>
              <blockquote className="rounded-xl border-l-4 border-primary bg-card p-4 leading-relaxed text-foreground">
                {copy.example}
              </blockquote>
            </div>
            <button type="button" onClick={configure} className={cn(btnPrimary, 'self-start')}>
              {copy.cta}
              <ArrowRight aria-hidden="true" />
            </button>
          </div>

          <ol className="flex flex-col justify-center gap-0 rounded-2xl bg-foreground p-6 text-white md:p-8">
            {copy.flow.map((item, i) => (
              <li key={item} className="relative flex gap-4 pb-8 last:pb-0">
                {i < copy.flow.length - 1 && (
                  <span className="absolute left-[15px] top-9 h-[calc(100%-2.5rem)] w-px bg-white/20" aria-hidden="true" />
                )}
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-white/25 font-mono text-xs">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex flex-col gap-1 pt-1">
                  <span className="font-medium">{item}</span>
                  <span className="text-sm text-white/60">{APP_NAMES[active]}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
