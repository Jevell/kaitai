'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { MonitorSmartphone, Plus } from 'lucide-react'
import { APP_NAMES, regionName } from '@/lib/data'
import { actions, useHydrated, useStore, useT, type Workflow } from '@/lib/store'
import { cn } from '@/lib/utils'
import {
  AppIcon,
  Card,
  EmptyState,
  HostStatusBadge,
  PageHeading,
  PageShell,
  btnOutline,
  btnPrimary,
} from '@/components/site/ui'

export function Workstations() {
  const { t, lang } = useT()
  const s = useStore()
  const hydrated = useHydrated()
  const router = useRouter()

  if (!hydrated) return <PageShell width="lg"><p className="text-muted-foreground">{t.common.loading}</p></PageShell>

  if (!s.workstation) {
    return (
      <PageShell width="lg">
        <EmptyState title={t.ws.empty} desc={t.ws.emptyDesc} href="/choose" cta={t.hero.primary} />
      </PageShell>
    )
  }

  const last = s.workflows[0]
  const fmt = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-TW' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })

  function resume(w: Workflow) {
    actions.resumeWorkflow(w)
    router.push('/workflow')
  }

  return (
    <PageShell width="lg">
      <PageHeading title={t.ws.title} desc={t.ws.desc} />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <Card className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-foreground text-white">
              <MonitorSmartphone className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-semibold">{regionName(s.workstation.region, lang)}</h2>
              <p className="text-sm text-muted-foreground">{t.choose.deviceValue}</p>
            </div>
          </div>
          <dl className="flex flex-col divide-y divide-border text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">{t.ws.apps}</dt>
              <dd className="flex items-center gap-1.5">
                {s.apps.length ? (
                  s.apps.map((a) => <AppIcon key={a} app={a} className="size-7 rounded-lg text-xs" />)
                ) : (
                  <span className="text-muted-foreground">{t.ws.noApps}</span>
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">{t.ws.host}</dt>
              <dd>
                <HostStatusBadge status={s.hostStatus} />
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-3">
            <Link href="/remote" className={btnPrimary}>
              {t.ws.remote}
            </Link>
            <Link href="/choose" className={btnOutline}>
              {t.ws.manage}
            </Link>
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-4">
            <h2 className="text-sm font-medium text-muted-foreground">{t.ws.last}</h2>
            {last ? (
              <>
                <div className="flex items-start gap-3">
                  <AppIcon app={last.app} />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-medium">{last.task}</p>
                    {last.expected && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{last.expected}</p>}
                  </div>
                </div>
                <button type="button" onClick={() => resume(last)} className={cn(btnPrimary, 'self-start')}>
                  {t.ws.resume}
                </button>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">{t.ws.noWorkflow}</p>
            )}
          </Card>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-semibold">{t.ws.allWorkflows}</h2>
              {s.apps.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    actions.startNewWorkflow(s.apps[0])
                    router.push('/workflow')
                  }}
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  {t.ws.newWorkflow}
                </button>
              )}
            </div>
            {s.workflows.length ? (
              <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card">
                {s.workflows.map((w) => (
                  <li key={w.id} className="flex items-center gap-3 p-4">
                    <AppIcon app={w.app} className="size-8 rounded-lg text-xs" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{w.task}</p>
                      <p className="text-xs text-muted-foreground">
                        {APP_NAMES[w.app]} · {t.ws.updated} {fmt.format(w.updatedAt)}
                        {w.hostLinked && ` · ${t.ws.hostLinked}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => resume(w)}
                      className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {t.ws.continue}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl border border-dashed border-input p-6 text-center text-sm text-muted-foreground">
                {t.ws.noWorkflow}
              </p>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  )
}
