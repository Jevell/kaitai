'use client'

import { useT } from '@/lib/store'
import { SectionHeading } from './section-heading'

export function Steps() {
  const { t } = useT()
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 md:px-6">
      <SectionHeading eyebrow={t.steps.eyebrow} title={t.steps.title} />
      <ol className="grid gap-4 md:grid-cols-3">
        {t.steps.items.map((step, i) => (
          <li key={step.title} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
            <span className="font-mono text-sm font-medium text-primary">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="text-lg font-semibold">{step.title}</h3>
            <p className="leading-relaxed text-muted-foreground">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
