'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Headset, Languages, MonitorSmartphone } from 'lucide-react'
import { actions, useHydrated, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { LogoMark } from './logo'
import { SupportChat } from './support-chat'

const pillLink =
  'inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export function SiteHeader() {
  const { t } = useT()
  const pathname = usePathname()
  const { user } = useStore()
  const hydrated = useHydrated()
  const [scrolled, setScrolled] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (pathname.startsWith('/m')) return null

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
          {hydrated && user ? (
            <Link
              href="/workstations"
              className={cn(pillLink, 'bg-foreground px-4 text-background hover:bg-foreground/90')}
            >
              <MonitorSmartphone className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.nav.myWorkstations}</span>
            </Link>
          ) : (
            <Link href="/signin" className={cn(pillLink, 'bg-foreground px-4 text-background hover:bg-foreground/90')}>
              {t.nav.signIn}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setChatOpen((v) => !v)}
            aria-haspopup="dialog"
            aria-expanded={chatOpen}
            className={cn(pillLink, 'border border-border bg-card px-4 text-foreground hover:bg-secondary')}
          >
            <Headset className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.nav.contact}</span>
            <span className="sr-only sm:hidden">{t.nav.contact}</span>
          </button>
        </nav>
      </div>
      <SupportChat open={chatOpen} onClose={() => setChatOpen(false)} />
    </header>
  )
}

