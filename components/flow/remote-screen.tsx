'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, ChevronLeft, Send } from 'lucide-react'
import { APP_IDS, APP_NAMES, type AppId } from '@/lib/data'
import { useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { AppIcon, EmptyState, PageHeading, PageShell, btnGhost } from '@/components/site/ui'

export function RemoteScreen() {
  const { t } = useT()
  const s = useStore()
  const [open, setOpen] = useState<AppId | null>(null)

  if (!s.workstation) {
    return (
      <PageShell>
        <EmptyState title={t.ws.empty} desc={t.ws.emptyDesc} href="/choose" cta={t.hero.primary} />
      </PageShell>
    )
  }

  const last = s.workflows.find((w) => w.app === open)

  return (
    <PageShell>
      <Link href="/workstations" className={cn(btnGhost, '-ml-3 mb-4')}>
        <ArrowLeft aria-hidden="true" />
        {t.remote.back}
      </Link>
      <PageHeading title={t.remote.title} desc={t.remote.desc} />

      <div className="flex justify-center">
        <div className="w-full max-w-[340px] rounded-[2.75rem] bg-foreground p-3 shadow-[0_30px_70px_-30px_rgba(14,27,61,0.6)]">
          <div className="flex aspect-[9/19] flex-col overflow-hidden rounded-[2.2rem] bg-[#f3f5fa]">
            <div className="flex items-center justify-between px-6 pb-2 pt-4 font-mono text-[11px] text-foreground">
              <span>9:41</span>
              <span className="h-5 w-20 rounded-full bg-foreground" aria-hidden="true" />
              <span>5G</span>
            </div>

            {open ? (
              <div className="flex flex-1 flex-col">
                <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => setOpen(null)}
                    className="inline-flex items-center rounded-md p-1 text-primary"
                    aria-label={t.remote.home}
                  >
                    <ChevronLeft className="size-5" aria-hidden="true" />
                  </button>
                  <AppIcon app={open} className="size-6 rounded-md text-xs" />
                  <span className="text-sm font-semibold">{APP_NAMES[open]}</span>
                  <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                    {t.remote.demo}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3 text-[13px] leading-relaxed">
                  <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground">
                    {last?.task ?? t.workflows[open].example.replace(/^[「“]|[」”]$/g, '')}
                  </p>
                  <p className="max-w-[90%] rounded-2xl rounded-bl-sm bg-card px-3 py-2 text-foreground shadow-sm">
                    {open === 'claude' ? t.remote.claudeReply : t.remote.geminiReply}
                  </p>
                </div>
                <div className="flex items-center gap-2 border-t border-border bg-card p-2.5">
                  <span className="flex-1 rounded-full bg-muted px-3 py-2 text-xs text-muted-foreground">{t.remote.input}</span>
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground" aria-hidden="true">
                    <Send className="size-3.5" />
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between p-6">
                <ul className="grid grid-cols-4 gap-x-3 gap-y-5">
                  {APP_IDS.map((app) => {
                    const ready = s.apps.includes(app)
                    return (
                      <li key={app}>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => setOpen(app)}
                          className="flex w-full flex-col items-center gap-1.5 rounded-xl disabled:opacity-40"
                        >
                          <AppIcon app={app} className="size-14 rounded-2xl text-xl" />
                          <span className="text-[11px] font-medium">{APP_NAMES[app]}</span>
                          {!ready && <span className="sr-only">{t.remote.notConfigured}</span>}
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <div className="mx-auto h-1 w-28 rounded-full bg-foreground/80" aria-hidden="true" />
              </div>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  )
}
