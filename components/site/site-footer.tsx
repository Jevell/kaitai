'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useT } from '@/lib/store'
import { LogoMark } from './logo'

export function SiteFooter() {
  const { t } = useT()
  const pathname = usePathname()
  if (pathname.startsWith('/m')) return null
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-6" />
            <span className="text-sm font-semibold">{t.brand}</span>
            <span className="hidden text-sm text-muted-foreground md:inline">· {t.footer.tagline}</span>
          </div>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/#regions" className="text-muted-foreground hover:text-foreground">
              {t.footer.regions}
            </Link>
            <Link href="/help" className="text-muted-foreground hover:text-foreground">
              {t.nav.help}
            </Link>
          </nav>
        </div>
        <div className="flex flex-col gap-2 border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground md:flex-row md:items-baseline md:justify-between md:gap-6">
          <p>{t.footer.disclaimer}</p>
          <p className="shrink-0">© 2026 {t.brand}</p>
        </div>
      </div>
    </footer>
  )
}
