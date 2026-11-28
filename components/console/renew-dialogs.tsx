'use client'

import { useState } from 'react'
import { CircleCheck } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { btnOutline, btnPrimary } from '@/components/site/ui'
import { useDateFormat, usd } from '@/components/console/shell'
import {
  CLAUDE_PLANS,
  REGIONS,
  RENTAL_MONTHS,
  deviceTotal,
  regionName,
  type RentalTerm,
} from '@/lib/data'
import { actions, addMonths, deviceExpiry, purchasedAccounts, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'

function useDeviceName() {
  const { t, lang } = useT()
  const s = useStore()
  const region = regionName(s.workstation?.region, lang)
  return s.deviceName ?? t.dash.device.defaultName(region)
}

function Success({ message, expiresAt, onClose }: { message: string; expiresAt: number | null; onClose: () => void }) {
  const { t } = useT()
  const fmt = useDateFormat()
  return (
    <div className="flex flex-col items-center gap-3 py-4 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
        <CircleCheck className="size-6" aria-hidden="true" />
      </span>
      <p className="font-medium" role="status">
        {message}
      </p>
      {expiresAt && <p className="text-sm text-muted-foreground">{fmt.date(expiresAt)}</p>}
      <button type="button" onClick={onClose} className={btnOutline}>
        {t.dash.common.close}
      </button>
    </div>
  )
}

function DeviceBody({ onClose }: { onClose: () => void }) {
  const { t } = useT()
  const d = t.dash.device.renewDialog
  const s = useStore()
  const fmt = useDateFormat()
  const name = useDeviceName()
  const region = REGIONS.find((r) => r.id === s.workstation?.region)
  const [term, setTerm] = useState<RentalTerm>('month')
  const [done, setDone] = useState(false)

  if (!region) return null
  const expiry = deviceExpiry(s) ?? Date.now()
  const nextExpiry = addMonths(expiry, RENTAL_MONTHS[term])
  const total = deviceTotal(region.monthly, term)

  return (
    <>
      <DialogHeader>
        <DialogTitle>{d.title}</DialogTitle>
        <DialogDescription>{d.desc(name)}</DialogDescription>
      </DialogHeader>
      {done ? (
        <Success message={d.success} expiresAt={deviceExpiry(s)} onClose={onClose} />
      ) : (
        <div className="flex flex-col gap-5">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">{d.term}</legend>
            <div className="grid grid-cols-2 gap-3">
              {(['month', 'quarter'] as const).map((k) => (
                <label
                  key={k}
                  className={cn(
                    'flex cursor-pointer flex-col gap-1 rounded-xl border border-border bg-card p-3.5 text-sm transition',
                    'has-checked:border-primary has-checked:bg-primary/5 has-checked:ring-2 has-checked:ring-primary/20',
                    'has-focus-visible:ring-3 has-focus-visible:ring-primary/30',
                  )}
                >
                  <input
                    type="radio"
                    name="renew-term"
                    value={k}
                    checked={term === k}
                    onChange={() => setTerm(k)}
                    className="sr-only"
                  />
                  <span className="font-medium">{k === 'month' ? d.termMonth : d.termQuarter}</span>
                  <span className="text-muted-foreground">
                    {usd(deviceTotal(region.monthly, k))}
                    {k === 'quarter' && <span className="ml-2 text-xs font-medium text-success">{d.save15}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <dl className="flex flex-col divide-y divide-border rounded-xl border border-border text-sm">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="text-muted-foreground">{d.current}</dt>
              <dd>{fmt.date(expiry)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="text-muted-foreground">{d.next}</dt>
              <dd className="font-medium text-primary">{fmt.date(nextExpiry)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="text-muted-foreground">{d.total}</dt>
              <dd className="text-lg font-semibold">{usd(total)}</dd>
            </div>
          </dl>
          <p className="text-xs leading-relaxed text-muted-foreground">{d.method}</p>
          <button
            type="button"
            className={btnPrimary}
            onClick={() => {
              actions.renewDevice(term)
              setDone(true)
            }}
          >
            {d.confirm(usd(total))}
          </button>
        </div>
      )}
    </>
  )
}

function AccountBody({ onClose }: { onClose: () => void }) {
  const { t } = useT()
  const d = t.dash.accounts.renewDialog
  const s = useStore()
  const fmt = useDateFormat()
  const account = purchasedAccounts(s)[0]
  const [done, setDone] = useState(false)

  if (!account) return null
  const plan = CLAUDE_PLANS.find((p) => p.id === account.plan)
  const total = plan?.monthly ?? 0
  const nextExpiry = addMonths(account.expiresAt, 1)

  return (
    <>
      <DialogHeader>
        <DialogTitle>{d.title}</DialogTitle>
        <DialogDescription>{d.desc('Claude', plan?.name ?? '')}</DialogDescription>
      </DialogHeader>
      {done ? (
        <Success message={d.success} expiresAt={account.expiresAt} onClose={onClose} />
      ) : (
        <div className="flex flex-col gap-5">
          <dl className="flex flex-col divide-y divide-border rounded-xl border border-border text-sm">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="text-muted-foreground">{t.dash.accounts.expires}</dt>
              <dd>{fmt.date(account.expiresAt)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="text-muted-foreground">{d.next}</dt>
              <dd className="font-medium text-primary">{fmt.date(nextExpiry)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="text-muted-foreground">{d.total}</dt>
              <dd className="text-lg font-semibold">{usd(total)}</dd>
            </div>
          </dl>
          <p className="text-xs leading-relaxed text-muted-foreground">{d.note}</p>
          <button
            type="button"
            className={btnPrimary}
            onClick={() => {
              actions.renewAccount()
              setDone(true)
            }}
          >
            {d.confirm(usd(total))}
          </button>
        </div>
      )}
    </>
  )
}

export function RenewDeviceDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DeviceBody onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

export function RenewAccountDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <AccountBody onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
