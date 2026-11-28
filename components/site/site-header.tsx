'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CircleHelp, Languages, MonitorSmartphone } from 'lucide-react'
import { actions, useHydrated, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { LogoMark } from './logo'

const pillLink =
  'inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export function SiteHeader() {
  const { t } = useT()
  const { user } = useStore()
  const hydrated = useHydrated()
  const pathname = usePathname()
  const isHome = pathname === '/'
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!isHome) {
      setActive(null)
      return
    }
    const ids = t.home.sections.map((s) => s.id)
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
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
  }, [isHome, t.home.sections])

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 md:px-6">
      <div
        className={cn(
          'mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 rounded-full border px-3 transition-all duration-300 md:px-4',
          scrolled
            ? 'border-border/80 bg-card/80 shadow-[0_8px_30px_-12px_rgb(14_27_61/0.18)] backdrop-blur-xl'
            : 'border-transparent bg-transparent',
        )}
      >
        <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-full pr-2" aria-label={t.nav.home}>
          <LogoMark className="size-8 transition-transform duration-300 hover:rotate-[-8deg]" />
          <span className="text-base font-semibold tracking-tight text-foreground">{t.brand}</span>
        </Link>

        <SectionNav active={active} isHome={isHome} />

        <nav className="flex shrink-0 items-center gap-1" aria-label="Account">
          <button
            type="button"
            onClick={actions.toggleLang}
            aria-label={t.nav.switchLabel}
            className={cn(pillLink, 'text-muted-foreground hover:bg-secondary hover:text-foreground')}
          >
            <Languages className="size-4" aria-hidden="true" />
            <span>{t.nav.switchTo}</span>
          </button>
          <Link
            href="/help"
            className={cn(pillLink, 'hidden text-muted-foreground hover:bg-secondary hover:text-foreground sm:inline-flex')}
          >
            <CircleHelp className="size-4" aria-hidden="true" />
            {t.nav.help}
          </Link>
          {hydrated && user ? (
            <Link
              href="/workstations"
              className={cn(pillLink, 'bg-foreground px-4 text-background hover:bg-foreground/90')}
            >
              <MonitorSmartphone className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.nav.myWorkstations}</span>
            </Link>
          ) : (
            <>
              <Link href="/signin" className={cn(pillLink, 'text-foreground hover:bg-secondary')}>
                {t.nav.signIn}
              </Link>
              <Link href="/signup" className={cn(pillLink, 'bg-foreground px-4 text-background hover:bg-foreground/90')}>
                {t.nav.signUp}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

function SectionNav({ active, isHome }: { active: string | null; isHome: boolean }) {
  const { t } = useT()
  const listRef = useRef<HTMLUListElement>(null)
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list || !active) {
      setIndicator(null)
      return
    }
    const el = list.querySelector<HTMLElement>(`[data-section="${active}"]`)
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth })
  }, [active, t])

  return (
    <nav aria-label="Sections" className="hidden lg:block">
      <ul
        ref={listRef}
        className="relative flex items-center gap-0.5 rounded-full border border-border bg-card/70 p-1 backdrop-blur"
      >
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-1 bottom-1 rounded-full bg-foreground transition-all duration-300 ease-out',
            indicator ? 'opacity-100' : 'opacity-0',
          )}
          style={indicator ? { left: indicator.left, width: indicator.width } : undefined}
        />
        {t.home.sections.map((s) => (
          <li key={s.id}>
            <a
              href={isHome ? `#${s.id}` : `/#${s.id}`}
              data-section={s.id}
              aria-current={active === s.id ? 'true' : undefined}
              className={cn(
                'relative z-10 inline-flex h-8 items-center rounded-full px-3.5 text-sm transition-colors duration-300',
                active === s.id ? 'text-background' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
