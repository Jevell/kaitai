'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useT } from '@/lib/store'
import { btnPrimary } from '@/components/site/ui'

export function ClosingCta() {
  const { t } = useT()
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-20 md:px-6">
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-card p-8 md:flex-row md:items-center md:p-10">
        <h2 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">{t.cta.title}</h2>
        <Link href="/choose" className={btnPrimary}>
          {t.cta.button}
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
