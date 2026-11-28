'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { useT } from '@/lib/store'
import { btnOutline, btnPrimary } from '@/components/site/ui'
import { Reveal } from './motion'

export function ClosingCta() {
  const { t } = useT()
  const ref = useRef<HTMLDivElement>(null)

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-24 md:px-6 md:pb-32">
      <Reveal>
        <div
          ref={ref}
          onPointerMove={onMove}
          className="relative overflow-hidden rounded-[2rem] border border-border bg-card px-6 py-16 text-center md:py-20"
          style={{ '--mx': '50%', '--my': '0px' } as React.CSSProperties}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity"
            style={{
              background: 'radial-gradient(420px circle at var(--mx) var(--my), rgb(36 83 224 / 0.16), transparent 70%)',
            }}
          />
          <div aria-hidden="true" className="bg-dots pointer-events-none absolute inset-0 opacity-40" />
          <div className="relative flex flex-col items-center">
            <h2 className="text-balance text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
              {t.home.closing.titleA}
              <span className="text-gradient">{t.home.closing.titleB}</span>
            </h2>
            <p className="mt-4 max-w-xl text-pretty text-muted-foreground">{t.home.closing.desc}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/choose" className={btnPrimary}>
                {t.cta.button}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/help" className={btnOutline}>
                {t.home.closing.secondary}
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
