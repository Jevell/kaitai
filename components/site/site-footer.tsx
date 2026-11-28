'use client'

import Link from 'next/link'
import { useT } from '@/lib/store'
import { LogoMark } from './logo'

export function SiteFooter() {
  const { t } = useT()
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-start md:justify-between md:px-6">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-6" />
            <span className="text-sm font-semibold">{t.brand}</span>
          </div>
          <p className="text-sm text-muted-foreground">{t.footer.tagline}</p>
          <p className="max-w-md text-xs leading-relaxed text-muted-foreground">{t.footer.disclaimer}</p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <Link href="/#regions" className="text-muted-foreground hover:text-foreground">
            {t.footer.regions}
          </Link>
          <Link href="/help" className="text-muted-foreground hover:text-foreground">
            {t.nav.help}
          </Link>
          <p className="pt-2 text-xs text-muted-foreground">© 2026 {t.brand}</p>
        </div>
      </div>
    </footer>
  )
}
