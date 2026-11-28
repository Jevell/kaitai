'use client'

import Link from 'next/link'
import { CircleHelp, Languages, MonitorSmartphone } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { actions, useHydrated, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { LogoMark } from './logo'

export function SiteHeader() {
  const { t } = useT()
  const { user } = useStore()
  const hydrated = useHydrated()

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-md" aria-label={t.nav.home}>
          <LogoMark className="size-7" />
          <span className="text-[15px] font-semibold tracking-tight text-foreground">{t.brand}</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main">
          <button
            type="button"
            onClick={actions.toggleLang}
            aria-label={t.nav.switchLabel}
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'h-9 px-2.5 text-muted-foreground')}
          >
            <Languages aria-hidden="true" />
            <span>{t.nav.switchTo}</span>
          </button>
          <Link
            href="/help"
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'h-9 px-2.5 text-muted-foreground')}
          >
            <CircleHelp aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{t.nav.help}</span>
          </Link>
          {hydrated && user ? (
            <Link href="/workstations" className={cn(buttonVariants(), 'h-9 px-3.5')}>
              <MonitorSmartphone aria-hidden="true" />
              {t.nav.myWorkstations}
            </Link>
          ) : (
            <>
              <Link
                href="/signin"
                className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'h-9 px-2.5 text-foreground')}
              >
                {t.nav.signIn}
              </Link>
              <Link href="/signup" className={cn(buttonVariants(), 'h-9 px-3.5')}>
                {t.nav.signUp}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
