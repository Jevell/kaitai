'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, Quote } from 'lucide-react'
import type { AppId } from '@/lib/data'
import { useT } from '@/lib/store'
import { AppIcon, btnPrimary } from '@/components/site/ui'
import { cn } from '@/lib/utils'
import { Reveal, SectionTitle, useInView } from './motion'

function useTyped(text: string, run: boolean, speed = 28) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    setCount(0)
    if (!run) return
    const id = window.setInterval(() => {
      setCount((c) => {
        if (c >= text.length) {
          window.clearInterval(id)
          return c
        }
        return c + 1
      })
    }, speed)
    return () => window.clearInterval(id)
  }, [text, run, speed])
  return { typed: text.slice(0, count), finished: count >= text.length }
}

export function Workflows() {
  const { t } = useT()
  const [app, setApp] = useState<AppId>('claude')
  const [ref, inView] = useInView<HTMLDivElement>(0.3)
  const w = t.workflows[app]
  const { typed, finished } = useTyped(w.example, inView)
  const log = t.home.timeline[app]

  return (
    <section id="workflows" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 md:px-6 md:py-32">
      <SectionTitle eyebrow={t.workflows.eyebrow} titleA={t.workflows.title} desc={t.workflows.intro} />

      <Reveal className="mt-10 flex justify-center">
        <div role="tablist" aria-label={t.workflows.eyebrow} className="relative grid grid-cols-2 rounded-full border border-border bg-card p-1">
          <span
            aria-hidden="true"
            className={cn(
              'absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-foreground transition-transform duration-300 ease-out',
              app === 'gemini' && 'translate-x-full',
            )}
          />
          {(['claude', 'gemini'] as const).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`wf-tab-${id}`}
              aria-selected={app === id}
              aria-controls="wf-panel"
              onClick={() => setApp(id)}
              className={cn(
                'relative z-10 flex h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-300 md:px-6',
                app === id ? 'text-background' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <AppIcon app={id} className="size-5 rounded-full text-[10px]" />
              {t.workflows[id].tab}
            </button>
          ))}
        </div>
      </Reveal>

      <div
        ref={ref}
        id="wf-panel"
        role="tabpanel"
        aria-labelledby={`wf-tab-${app}`}
        className="mt-10 grid gap-5 md:grid-cols-2"
      >
        <div key={app} className="flex flex-col animate-in fade-in slide-in-from-left-3 duration-500">
          <h3 className="text-balance text-2xl font-semibold tracking-tight text-foreground md:text-3xl">{w.title}</h3>
          <p className="mt-3 text-xs font-medium text-muted-foreground">{t.workflows.sceneLabel}</p>
          <p className="mt-1 text-pretty leading-relaxed text-muted-foreground">{w.scene}</p>

          <figure className="relative mt-6 rounded-2xl border border-border bg-card p-5">
            <Quote className="absolute right-4 top-4 size-5 text-primary/20" aria-hidden="true" />
            <figcaption className="text-xs font-medium text-primary">{t.workflows.exampleLabel}</figcaption>
            <p className="sr-only">{w.example}</p>
            <p aria-hidden="true" className="mt-2 min-h-[4.5rem] text-pretty leading-relaxed text-foreground">
              {typed}
              {!finished && <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-primary animate-caret" />}
            </p>
          </figure>

          <ol className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            {w.flow.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded-full bg-secondary px-3 py-1 text-foreground">{step}</span>
                {i < w.flow.length - 1 && <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden="true" />}
              </li>
            ))}
          </ol>

          <Link href={`/choose?app=${app}`} className={cn(btnPrimary, 'mt-8 self-start')}>
            {w.cta}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 md:p-7">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">{t.home.timeline.title}</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              {t.workflows[app].tab}
            </span>
          </div>
          <ol key={app} className="relative mt-6 flex flex-col gap-6">
            <span aria-hidden="true" className="absolute bottom-2 left-[71px] top-2 w-px bg-border" />
            {log.map((item, i) => (
              <li
                key={item.time}
                className={cn(
                  'relative grid grid-cols-[56px_16px_1fr] items-start gap-2 transition-all duration-500',
                  inView ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-0',
                )}
                style={{ transitionDelay: `${300 + i * 260}ms` }}
              >
                <span className="pt-0.5 font-mono text-xs text-muted-foreground">{item.time}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'relative z-10 mt-1.5 size-2.5 rounded-full ring-4 ring-card',
                    i === log.length - 1 ? 'bg-success' : app === 'claude' ? 'bg-[#c96442]' : 'bg-primary',
                  )}
                />
                <div>
                  <p className="font-medium text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
