'use client'

import { useEffect, useState } from 'react'
import { useT } from '@/lib/store'
import { cn } from '@/lib/utils'

export function SectionRail() {
  const { t } = useT()
  const sections = t.home.sections
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.25, 0.5, 1] },
    )
    els.forEach((el) => io.observe(el))
    const onTop = () => window.scrollY < 300 && setActive(null)
    window.addEventListener('scroll', onTop, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onTop)
    }
  }, [sections])

  const activeIndex = sections.findIndex((s) => s.id === active)

  return (
    <nav
      aria-label="Sections"
      className="pointer-events-none fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 lg:block xl:right-6"
    >
      <ul className="pointer-events-auto relative flex flex-col items-end gap-1 rounded-full border border-border bg-card/70 px-1.5 py-3 shadow-[0_8px_30px_-12px_rgb(14_27_61/0.18)] backdrop-blur-xl">
        <span
          aria-hidden="true"
          className="absolute top-5 right-[17px] bottom-5 w-px bg-border"
        />
        <span
          aria-hidden="true"
          className="absolute top-5 right-[17px] w-px bg-primary transition-all duration-500 ease-out"
          style={{
            height: activeIndex < 0 ? 0 : `calc((100% - 2.5rem) * ${activeIndex / (sections.length - 1)})`,
          }}
        />
        {sections.map((s, i) => {
          const isActive = active === s.id
          const isPassed = activeIndex >= i
          return (
            <li key={s.id} className="relative">
              <a
                href={`#${s.id}`}
                aria-current={isActive ? 'true' : undefined}
                aria-label={s.label}
                className="group relative flex h-8 items-center justify-end rounded-full pr-1.5 pl-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span
                  className={cn(
                    'absolute right-8 translate-x-1 whitespace-nowrap rounded-full border border-border bg-card px-3 py-1 text-xs font-medium opacity-0 shadow-sm transition-all duration-200',
                    'group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100',
                    isActive ? 'text-foreground min-[1500px]:translate-x-0 min-[1500px]:opacity-100' : 'text-muted-foreground',
                  )}
                >
                  {s.label}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'relative z-10 block rounded-full border-2 transition-all duration-300',
                    isActive
                      ? 'size-3 border-primary bg-primary shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_18%,transparent)]'
                      : isPassed
                        ? 'size-2.5 border-primary bg-card'
                        : 'size-2.5 border-border bg-card group-hover:border-primary/60',
                  )}
                />
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
