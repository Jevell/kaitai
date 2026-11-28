'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useT } from '@/lib/store'
import { btnOutline, btnPrimary } from '@/components/site/ui'
import { HeroVisual } from './hero-visual'

export function Hero() {
  const { t } = useT()
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 md:px-6 md:pt-20 lg:grid-cols-[1.05fr_1fr]">
      <div className="flex flex-col items-start gap-6">
        <p className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          {t.hero.eyebrow}
        </p>
        <h1 className="text-balance break-keep text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-5xl lg:text-[3.4rem]">
          {t.hero.title}
        </h1>
        <p className="max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">{t.hero.subtitle}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/choose" className={btnPrimary}>
            {t.hero.primary}
            <ArrowRight aria-hidden="true" />
          </Link>
          <a href="#workflows" className={btnOutline}>
            {t.hero.secondary}
          </a>
        </div>
      </div>
      <HeroVisual />
    </section>
  )
}
