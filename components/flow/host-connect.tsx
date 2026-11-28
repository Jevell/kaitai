'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { actions, useStore, useT, type Host } from '@/lib/store'
import { cn } from '@/lib/utils'
import {
  Card,
  DemoNotice,
  Field,
  HostStatusBadge,
  PageHeading,
  PageShell,
  btnGhost,
  btnOutline,
  btnPrimary,
  inputClass,
} from '@/components/site/ui'

export function HostConnect() {
  const { t } = useT()
  const s = useStore()
  const [host, setHost] = useState<Host>(
    s.host ?? {
      name: t.host.sampleName,
      address: 'dev.example.internal',
      port: '22',
      username: 'demo',
      folder: '~/projects/member-portal',
    },
  )
  const [testing, setTesting] = useState(false)

  const set = (k: keyof Host) => (e: React.ChangeEvent<HTMLInputElement>) => setHost((h) => ({ ...h, [k]: e.target.value }))

  function test(e: React.FormEvent) {
    e.preventDefault()
    setTesting(true)
    window.setTimeout(() => {
      actions.setHost(host, 'connected')
      setTesting(false)
    }, 900)
  }

  const status = s.hostStatus

  return (
    <PageShell>
      <Link href="/workflow" className={cn(btnGhost, '-ml-3 mb-4')}>
        <ArrowLeft aria-hidden="true" />
        {t.host.back}
      </Link>
      <PageHeading title={t.host.title} desc={t.host.desc} />
      <DemoNotice />
      <div className="flex flex-col gap-6">
        <Card>
          <form onSubmit={test} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="h-name" label={t.host.name}>
                <input id="h-name" className={inputClass} value={host.name} onChange={set('name')} />
              </Field>
              <Field id="h-user" label={t.host.username}>
                <input id="h-user" className={cn(inputClass, 'font-mono')} value={host.username} onChange={set('username')} />
              </Field>
              <Field id="h-addr" label={t.host.address}>
                <input id="h-addr" className={cn(inputClass, 'font-mono')} value={host.address} onChange={set('address')} />
              </Field>
              <Field id="h-port" label={t.host.port}>
                <input id="h-port" inputMode="numeric" className={cn(inputClass, 'font-mono')} value={host.port} onChange={set('port')} />
              </Field>
            </div>
            <Field id="h-folder" label={t.host.folder}>
              <input id="h-folder" className={cn(inputClass, 'font-mono')} value={host.folder} onChange={set('folder')} />
            </Field>
            <button type="submit" disabled={testing} className={cn(btnPrimary, 'mt-2 self-start')}>
              {testing && <Loader2 className="animate-spin" aria-hidden="true" />}
              {testing ? t.host.testing : status === 'offline' ? t.host.reconnect : t.host.test}
            </button>
          </form>
        </Card>

        <Card className="flex flex-col gap-4" >
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-semibold">{t.ws.host}</h2>
            <HostStatusBadge status={status} />
          </div>
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {t.host.statusHelp[status]}
          </p>
          {(status === 'connected' || status === 'offline') && (
            <div className="flex flex-wrap gap-3">
              {status === 'connected' && (
                <button type="button" onClick={() => actions.setHostStatus('offline')} className={cn(btnOutline, 'h-9 text-sm')}>
                  {t.host.simulateOffline}
                </button>
              )}
              <button
                type="button"
                onClick={() => actions.setHostStatus('disconnected')}
                className={cn(btnOutline, 'h-9 text-sm text-destructive hover:text-destructive')}
              >
                {t.host.disconnect}
              </button>
            </div>
          )}
        </Card>
      </div>
    </PageShell>
  )
}
