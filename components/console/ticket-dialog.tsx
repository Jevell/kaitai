'use client'

import Link from 'next/link'
import { useState } from 'react'
import { CircleCheck } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, btnOutline, btnPrimary, inputClass } from '@/components/site/ui'
import { regionName } from '@/lib/data'
import { actions, useStore, useT, type TicketKind } from '@/lib/store'
import { cn } from '@/lib/utils'

const KINDS: TicketKind[] = ['fault', 'billing', 'account', 'other']

function Body({ preset, onClose }: { preset: TicketKind | null; onClose: () => void }) {
  const { t, lang } = useT()
  const d = t.dash.tickets
  const s = useStore()
  const deviceName = s.workstation
    ? (s.deviceName ?? t.dash.device.defaultName(regionName(s.workstation.region, lang)))
    : null
  const [kind, setKind] = useState<TicketKind>(preset ?? 'other')
  const [subject, setSubject] = useState('')
  const [detail, setDetail] = useState('')
  const [device, setDevice] = useState<string>(preset === 'fault' && deviceName ? deviceName : '')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!subject.trim()) return setError(d.form.errSubject)
    if (!detail.trim()) return setError(d.form.errDetail)
    actions.createTicket({
      kind,
      title: subject.trim(),
      desc: detail.trim(),
      device: device || null,
    })
    setDone(true)
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{preset === 'fault' ? d.form.faultTitle : d.form.title}</DialogTitle>
        <DialogDescription>{d.form.desc}</DialogDescription>
      </DialogHeader>
      {done ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
            <CircleCheck className="size-6" aria-hidden="true" />
          </span>
          <p className="font-medium" role="status">
            {d.form.success}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={onClose} className={btnOutline}>
              {t.dash.common.close}
            </button>
            <Link href="/workstations/tickets" onClick={onClose} className={btnPrimary}>
              {d.form.viewTickets}
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          {preset !== 'fault' && (
            <Field id="ticket-kind" label={d.form.kind}>
              <select
                id="ticket-kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as TicketKind)}
                className={inputClass}
              >
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {d.kinds[k]}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field id="ticket-subject" label={d.form.subject}>
            <input
              id="ticket-subject"
              value={subject}
              maxLength={80}
              onChange={(e) => {
                setSubject(e.target.value)
                setError('')
              }}
              placeholder={d.form.subjectPlaceholder}
              className={inputClass}
            />
          </Field>
          <Field id="ticket-detail" label={d.form.detail}>
            <textarea
              id="ticket-detail"
              value={detail}
              maxLength={1000}
              onChange={(e) => {
                setDetail(e.target.value)
                setError('')
              }}
              placeholder={d.form.detailPlaceholder}
              rows={4}
              className={cn(inputClass, 'h-auto min-h-28 resize-y py-2.5 leading-relaxed')}
            />
          </Field>
          {deviceName && (
            <Field id="ticket-device" label={d.form.device}>
              <select
                id="ticket-device"
                value={device}
                onChange={(e) => setDevice(e.target.value)}
                className={inputClass}
              >
                <option value="">{d.form.noDevice}</option>
                <option value={deviceName}>{deviceName}</option>
              </select>
            </Field>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <button type="submit" className={btnPrimary}>
            {d.form.submit}
          </button>
        </form>
      )}
    </>
  )
}

export function TicketDialog({
  open,
  onOpenChange,
  preset = null,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  preset?: TicketKind | null
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <Body preset={preset} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
