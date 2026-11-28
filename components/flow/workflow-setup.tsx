'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Check, Server } from 'lucide-react'
import { APP_NAMES, type AppId } from '@/lib/data'
import { actions, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import {
  AppIcon,
  Card,
  DemoNotice,
  EmptyState,
  Field,
  HostStatusBadge,
  PageHeading,
  PageShell,
  btnOutline,
  btnPrimary,
  inputClass,
} from '@/components/site/ui'

export function WorkflowSetup() {
  return (
    <PageShell>
      <WorkflowSetupInner />
    </PageShell>
  )
}

function WorkflowSetupInner() {
  const { t } = useT()
  const s = useStore()
  const router = useRouter()
  const [error, setError] = useState('')

  if (!s.apps.length) {
    return <EmptyState title={t.workflow.noApps} desc={t.choose.desc} href="/choose" cta={t.workflow.toApps} />
  }

  const app: AppId = s.draft && s.apps.includes(s.draft.app) ? s.draft.app : s.apps[0]
  const task = s.draft?.task ?? ''
  const expected = s.draft?.expected ?? ''
  const signedIn = s.appSignedIn[app]
  const copy = t.workflows[app]

  function fillExample() {
    actions.setDraft({
      app,
      task: copy.example.replace(/^[「“]|[」”]$/g, ''),
      expected: app === 'claude' ? t.workflow.expectedClaude : t.workflow.expectedGemini,
    })
    setError('')
  }

  function save() {
    if (!signedIn) return setError(t.workflow.errSignIn)
    if (!task.trim()) return setError(t.workflow.errTask)
    if (actions.saveWorkflow()) router.push('/workstations')
  }

  return (
    <>
      <PageHeading eyebrow={t.common.step(3, 3)} title={t.workflow.title} desc={t.workflow.desc} />
      <DemoNotice />
      <div className="flex flex-col gap-6">
        <Card className="flex flex-col gap-5">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t.workflow.app}</legend>
            <div className="flex flex-wrap gap-2">
              {s.apps.map((a) => (
                <label
                  key={a}
                  className={cn(
                    'flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-primary/25',
                    a === app ? 'border-primary bg-accent text-foreground' : 'border-border hover:border-input',
                  )}
                >
                  <input
                    type="radio"
                    name="app"
                    className="sr-only"
                    checked={a === app}
                    onChange={() => {
                      actions.setDraft({ app: a })
                      setError('')
                    }}
                  />
                  <AppIcon app={a} className="size-6 rounded-md text-xs" />
                  {APP_NAMES[a]}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/70 p-4">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">{t.workflow.signInStatus}</span>
              <span className={cn('flex items-center gap-1.5 text-sm font-medium', signedIn && 'text-success')}>
                {signedIn && <Check className="size-4" aria-hidden="true" />}
                {signedIn ? t.workflow.signedIn : t.workflow.notSignedIn}
              </span>
            </div>
            {!signedIn && (
              <button
                type="button"
                onClick={() => {
                  actions.signInApp(app)
                  setError('')
                }}
                className={cn(btnOutline, 'h-9 text-sm')}
              >
                {t.workflow.simulateSignIn}
              </button>
            )}
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={fillExample} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
              {t.workflow.useExample}
            </button>
          </div>
          <Field id="task" label={t.workflow.task}>
            <textarea
              id="task"
              rows={4}
              className={cn(inputClass, 'h-auto py-2.5')}
              placeholder={t.workflow.taskPlaceholder}
              value={task}
              onChange={(e) => actions.setDraft({ app, task: e.target.value })}
            />
          </Field>
          <Field id="expected" label={t.workflow.expected}>
            <textarea
              id="expected"
              rows={2}
              className={cn(inputClass, 'h-auto py-2.5')}
              placeholder={t.workflow.expectedPlaceholder}
              value={expected}
              onChange={(e) => actions.setDraft({ app, expected: e.target.value })}
            />
          </Field>
        </Card>

        {app === 'claude' ? (
          <Card className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary">
                  <Server className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-semibold">{t.workflow.hostTitle}</h2>
                  <p className="text-sm text-muted-foreground">{t.workflow.hostDesc}</p>
                </div>
              </div>
              <HostStatusBadge status={s.hostStatus} />
            </div>
            {s.host && s.hostStatus !== 'none' && (
              <p className="font-mono text-sm text-muted-foreground">
                {s.host.name} · {s.host.folder}
              </p>
            )}
            <Link href="/host" className={cn(btnOutline, 'self-start')}>
              {s.hostStatus === 'none' ? t.workflow.connectHost : t.workflow.manageHost}
            </Link>
          </Card>
        ) : (
          <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">{t.workflow.researchNote}</p>
        )}

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <button type="button" onClick={save} className={cn(btnPrimary, 'self-start')}>
          {t.workflow.save}
        </button>
      </div>
    </>
  )
}
