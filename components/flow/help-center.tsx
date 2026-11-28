'use client'

import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { useT } from '@/lib/store'
import { PageHeading, PageShell, btnOutline } from '@/components/site/ui'

export function HelpCenter() {
  const { t } = useT()
  return (
    <PageShell>
      <PageHeading title={t.help.title} desc={t.help.desc} />
      <div className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card">
        {t.help.faqs.map((f) => (
          <details key={f.q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {f.q}
              <ChevronDown className="size-4 shrink-0 text-muted-foreground transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="pt-3 leading-relaxed text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
      <div className="mt-10 flex flex-col items-start gap-3">
        <p className="text-muted-foreground">{t.help.more}</p>
        <Link href="/#workflows" className={btnOutline}>
          {t.help.explore}
        </Link>
      </div>
    </PageShell>
  )
}
