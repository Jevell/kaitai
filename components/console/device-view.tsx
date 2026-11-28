'use client'

import Link from 'next/link'
import { useState } from 'react'
import { MonitorSmartphone, Pencil, TriangleAlert } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { inputClass } from '@/components/site/ui'
import { EmptyPanel, emptyActionClass } from '@/components/console/empty-panel'
import { ConsoleHeading, ExpiryText, useNow } from '@/components/console/shell'
import { MobileAccess } from '@/components/console/mobile-access'
import { RenewDeviceDialog } from '@/components/console/renew-dialogs'
import { TicketDialog } from '@/components/console/ticket-dialog'
import { regionName } from '@/lib/data'
import { actions, deviceExpiry, deviceId, isRestarting, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'

const NAME_MAX = 20

const flatBase =
  'inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-50'
const flatPrimary = cn(flatBase, 'bg-primary text-primary-foreground hover:bg-primary/90')
const flatOutline = cn(flatBase, 'border border-border bg-card text-foreground hover:bg-muted')

export function DeviceView() {
  const { t, lang } = useT()
  const d = t.dash.device
  const s = useStore()
  const now = useNow()
  const [renewOpen, setRenewOpen] = useState(false)
  const [restartOpen, setRestartOpen] = useState(false)
  const [faultOpen, setFaultOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  if (!s.workstation) {
    return (
      <>
        <ConsoleHeading title={d.title} desc={d.desc} />
        <EmptyPanel
          icon={MonitorSmartphone}
          title={t.ws.empty}
          desc={t.ws.emptyDesc}
          action={
            <Link href="/choose" className={emptyActionClass}>
              {t.hero.primary}
            </Link>
          }
        />
      </>
    )
  }

  const region = regionName(s.workstation.region, lang)
  const name = s.deviceName ?? d.defaultName(region)
  const restarting = isRestarting(s, now)
  const expiry = deviceExpiry(s) ?? now

  function startEdit() {
    setDraft(name)
    setEditing(true)
  }

  function saveName() {
    actions.renameDevice(draft)
    setEditing(false)
  }

  return (
    <>
      <ConsoleHeading title={d.title} desc={d.desc} />

      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-4 px-5 py-5 sm:px-6">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <MonitorSmartphone className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 basis-48">
            {editing ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  saveName()
                }}
                className="flex flex-wrap items-center gap-2"
              >
                <label htmlFor="device-name" className="sr-only">
                  {d.name}
                </label>
                <input
                  id="device-name"
                  autoFocus
                  value={draft}
                  maxLength={NAME_MAX}
                  placeholder={d.namePlaceholder}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
                  className={cn(inputClass, 'h-9 w-56 rounded-lg')}
                />
                <button type="submit" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                  {t.dash.common.save}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                  {t.dash.common.cancel}
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-1">
                <h2 className="truncate text-base font-semibold sm:text-lg">{name}</h2>
                <button
                  type="button"
                  onClick={startEdit}
                  aria-label={d.rename}
                  className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
            <p className="mt-0.5 text-sm text-muted-foreground">{d.spec(region)}</p>
            {editing && <p className="mt-1 text-xs text-muted-foreground">{d.nameHint}</p>}
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto sm:shrink-0 sm:justify-end">
            {restarting ? (
              <button type="button" disabled title={d.openDisabled} className={flatPrimary}>
                {d.open}
              </button>
            ) : (
              <Link href="/remote" className={flatPrimary}>
                {d.open}
              </Link>
            )}
            <button type="button" disabled={restarting} onClick={() => setRestartOpen(true)} className={flatOutline}>
              {d.restart}
            </button>
            <MobileAccess deviceId={deviceId(s) ?? ''} />
            <button type="button" onClick={() => setFaultOpen(true)} className={flatOutline}>
              {d.fault}
            </button>
          </div>
        </div>

        <dl className="grid divide-y divide-border border-t border-border text-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-4 sm:px-6">
            <dt className="text-xs text-muted-foreground">{d.region}</dt>
            <dd className="mt-1 font-medium">{region}</dd>
          </div>
          <div className="px-5 py-4 sm:px-6">
            <dt className="text-xs text-muted-foreground">{d.status}</dt>
            <dd
              className={cn(
                'mt-1 flex items-center gap-2 font-medium',
                restarting ? 'text-warning' : 'text-success',
              )}
            >
              <span
                className={cn('size-2 rounded-full', restarting ? 'animate-pulse bg-warning' : 'bg-success')}
                aria-hidden="true"
              />
              {restarting ? d.statuses.restarting : d.statuses.online}
            </dd>
          </div>
          <div className="px-5 py-4 sm:px-6">
            <dt className="text-xs text-muted-foreground">{d.expires}</dt>
            <dd className="mt-1 flex items-start justify-between gap-3">
              <ExpiryText expiresAt={expiry} now={now} />
              <button
                type="button"
                onClick={() => setRenewOpen(true)}
                className="shrink-0 rounded-md border border-primary/30 px-2.5 py-1 text-xs font-medium text-primary transition hover:bg-primary/10"
              >
                {d.renew}
              </button>
            </dd>
          </div>
        </dl>

        {restarting && (
          <p
            role="status"
            className="flex items-start gap-2 border-t border-border bg-warning/10 px-5 py-3 text-sm leading-relaxed text-warning sm:px-6"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {d.restartingNote}
          </p>
        )}
      </section>

      <RenewDeviceDialog open={renewOpen} onOpenChange={setRenewOpen} />
      <TicketDialog open={faultOpen} onOpenChange={setFaultOpen} preset="fault" />

      <AlertDialog open={restartOpen} onOpenChange={setRestartOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{d.restartDialog.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {d.restartDialog.desc(name)}
              <br />
              {d.restartDialog.time}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.dash.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setRestartOpen(false)
                actions.restartDevice()
              }}
            >
              {d.restartDialog.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
