'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Check } from 'lucide-react'
import { APP_IDS, APP_NAMES, type AppId } from '@/lib/data'
import { actions, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { AppIcon, DemoNotice, EmptyState, PageHeading, PageShell, btnPrimary } from '@/components/site/ui'

export function ChooseApps() {
  return (
    <PageShell>
      <ChooseAppsInner />
    </PageShell>
  )
}

function ChooseAppsInner() {
  const { t } = useT()
  const s = useStore()
  const router = useRouter()
  const [picked, setPicked] = useState<AppId[]>(s.apps.length ? s.apps : [s.preferredApp])
  const [error, setError] = useState('')

  if (!s.workstation) {
    return <EmptyState title={t.ws.empty} desc={t.ws.emptyDesc} href="/choose" cta={t.hero.primary} />
  }

  function toggle(app: AppId) {
    setError('')
    setPicked((p) => (p.includes(app) ? p.filter((a) => a !== app) : [...p, app]))
  }

  function save() {
    if (!picked.length) {
      setError(t.apps.none)
      return
    }
    actions.saveApps(APP_IDS.filter((a) => picked.includes(a)))
    router.push('/workflow')
  }

  return (
    <>
      <PageHeading eyebrow={t.common.step(2, 3)} title={t.apps.title} desc={t.apps.desc} />
      <DemoNotice />
      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">{t.apps.title}</legend>
        {APP_IDS.map((app) => {
          const on = picked.includes(app)
          return (
            <label
              key={app}
              className={cn(
                'flex cursor-pointer items-center gap-4 rounded-2xl border bg-card p-5 transition has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-primary/25',
                on ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-input',
              )}
            >
              <input type="checkbox" checked={on} onChange={() => toggle(app)} className="sr-only" />
              <AppIcon app={app} className="size-12 text-lg" />
              <span className="flex flex-1 flex-col gap-1">
                <span className="font-semibold">{APP_NAMES[app]}</span>
                <span className="text-sm text-muted-foreground">{app === 'claude' ? t.apps.claudeDesc : t.apps.geminiDesc}</span>
              </span>
              <span
                className={cn(
                  'inline-flex size-6 items-center justify-center rounded-md border',
                  on ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card',
                )}
                aria-hidden="true"
              >
                {on && <Check className="size-4" />}
              </span>
              {on && <span className="sr-only">{t.apps.selected}</span>}
            </label>
          )
        })}
      </fieldset>
      {error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}
      <button type="button" onClick={save} className={cn(btnPrimary, 'mt-8')}>
        {t.apps.button}
      </button>
    </>
  )
}
