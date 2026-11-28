'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useT } from '@/lib/store'
import { btnOutline, btnPrimary } from '@/components/site/ui'
import { HeroStage } from './hero-stage'
import { Reveal } from './motion'

export function Hero() {
  const { t } = useT()
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[640px] bg-[radial-gradient(60%_50%_at_50%_0%,rgb(36_83_224/0.14),transparent_70%)]"
      />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 pt-16 text-center md:px-6 md:pt-24">
        <Reveal>
          <span className="inline-flex h-8 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-muted-foreground shadow-sm">
            <span className="relative flex size-2">
              <span className="absolute inset-0 rounded-full bg-success animate-ping-slow" aria-hidden="true" />
              <span className="relative size-2 rounded-full bg-success" aria-hidden="true" />
            </span>
            {t.home.live}
          </span>
        </Reveal>

        <Reveal delay={80} className="mt-6">
          <h1 className="text-balance text-5xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-7xl">
            <span className="block">{t.home.titleA}</span>
            <span className="text-gradient block pb-2">{t.home.titleB}</span>
          </h1>
        </Reveal>

        <Reveal delay={160} className="mt-5 max-w-2xl">
          <p className="text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">{t.hero.subtitle}</p>
        </Reveal>

        <Reveal delay={240} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/choose" className={btnPrimary}>
            {t.hero.primary}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <a href="#workflows" className={btnOutline}>
            {t.hero.secondary}
          </a>
        </Reveal>
        <Reveal delay={300} className="mt-4">
          <p className="text-xs text-muted-foreground">{t.home.ctaNote}</p>
        </Reveal>

        <Reveal delay={360} className="mt-14 w-full">
          <HeroStage />
        </Reveal>
      </div>
    </section>
  )
}
