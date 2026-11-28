'use client'

import Link from 'next/link'
import { Globe2 } from 'lucide-react'
import { useT } from '@/lib/store'
import { PageShell, btnPrimary } from '@/components/site/ui'

export default function UnavailablePage() {
  const { t } = useT()
  return (
    <PageShell width="sm">
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-secondary">
          <Globe2 className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight">{t.unavailable.title}</h1>
        <p className="text-muted-foreground">{t.unavailable.body}</p>
        <Link href="/#regions" className={btnPrimary}>
          {t.unavailable.button}
        </Link>
      </div>
    </PageShell>
  )
}
