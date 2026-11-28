'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, Clock, LoaderCircle, Lock } from 'lucide-react'
import { CLAUDE_PLANS, PAYMENT_METHODS, REGIONS, deviceTotal, type PaymentMethodId } from '@/lib/data'
import { actions, useStore, useT, type Purchase } from '@/lib/store'
import { cn } from '@/lib/utils'
import {
  Card,
  EmptyState,
  Field,
  PageShell,
  btnOutline,
  btnPrimary,
  inputClass,
} from '@/components/site/ui'
import { METHOD_COLORS, MethodMark } from './method-mark'

const usd = (n: number) => `$${n}`
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function PayScreen() {
  return (
    <PageShell width="md">
      <PayInner />
    </PageShell>
  )
}

function PayInner() {
  const { t } = useT()
  const { purchase } = useStore()

  if (!purchase) {
    return <EmptyState title={t.pay.empty} desc={t.pay.emptyDesc} href="/choose" cta={t.pay.toChoose} />
  }
  return purchase.paidAt ? <Success purchase={purchase} /> : <Gateway purchase={purchase} />
}

function QrCode({ seed, color, label }: { seed: string; color: string; label: string }) {
  const size = 29
  const cells = useMemo(() => {
    let h = 2166136261
    for (const ch of seed) {
      h ^= ch.charCodeAt(0)
      h = Math.imul(h, 16777619)
    }
    const rnd = () => {
      h ^= h << 13
      h ^= h >>> 17
      h ^= h << 5
      return (h >>> 0) / 4294967296
    }
    const corners = [
      [0, 0],
      [size - 7, 0],
      [0, size - 7],
    ]
    const out: Array<[number, number]> = []
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const corner = corners.find(([cx, cy]) => x >= cx - 1 && x <= cx + 7 && y >= cy - 1 && y <= cy + 7)
        if (corner) {
          const dx = x - corner[0]
          const dy = y - corner[1]
          if (dx < 0 || dy < 0 || dx > 6 || dy > 6) continue
          const ring = dx === 0 || dy === 0 || dx === 6 || dy === 6
          const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4
          if (ring || core) out.push([x, y])
        } else if (rnd() > 0.52) {
          out.push([x, y])
        }
      }
    }
    return out
  }, [seed])

  return (
    <svg viewBox={`-2 -2 ${size + 4} ${size + 4}`} role="img" aria-label={label} className="size-full rounded-xl bg-white">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={color} />
      ))}
    </svg>
  )
}

function Gateway({ purchase }: { purchase: Purchase }) {
  const { t, lang } = useT()
  const c = t.checkout
  const g = t.pay
  const p = t.home.pricing
  const [processing, setProcessing] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const region = REGIONS.find((r) => r.id === purchase.region) ?? REGIONS[0]
  const planInfo = CLAUDE_PLANS.find((pl) => pl.id === purchase.plan) ?? CLAUDE_PLANS[0]
  const termLabel = purchase.term === 'month' ? p.month : p.quarter
  const device = deviceTotal(region.monthly, purchase.term)
  const method = purchase.method
  const brand = METHOD_COLORS[method]

  function pay() {
    setProcessing(true)
    timer.current = window.setTimeout(() => actions.completePurchase(), 1400)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[0_40px_80px_-40px_rgb(15_23_42/0.35)]">
        <div
          className="flex items-center justify-between gap-4 px-5 py-4 text-white md:px-7"
          style={{ backgroundColor: brand }}
        >
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/20 text-sm font-bold">
              <Lock className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-semibold leading-tight">{c.methods[method].name}</h1>
              <p className="text-xs text-white/80">{g.secure}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-white/80">{g.amount}</p>
            <p className="text-2xl font-semibold tabular-nums">{usd(purchase.total)}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-[1fr_1.15fr]">
          <div className="flex flex-col gap-4 border-b border-border bg-muted/40 p-5 md:border-b-0 md:border-r md:p-7">
            <p className="text-sm font-semibold text-foreground">{g.summary}</p>
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{g.merchant}</dt>
                <dd className="font-medium">{t.brand}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{g.orderNo}</dt>
                <dd className="font-mono text-xs font-medium">{purchase.id}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-border pt-3">
                <dt className="text-muted-foreground">{p.lineDevice(region.name[lang], termLabel)}</dt>
                <dd className="font-medium tabular-nums">{usd(device)}</dd>
              </div>
              {purchase.needMember && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{p.lineMember(planInfo.name)}</dt>
                  <dd className="font-medium tabular-nums">{usd(planInfo.monthly)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 border-t border-border pt-3 text-base font-semibold">
                <dt>{p.dueNow}</dt>
                <dd className="tabular-nums">{usd(purchase.total)}</dd>
              </div>
            </dl>
            <p className="text-xs leading-relaxed text-muted-foreground">{c.onePay}</p>
          </div>

          <div className="flex flex-col gap-5 p-5 md:p-7">
            <div role="radiogroup" aria-label={c.methodTitle} className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((m) => {
                const on = m === method
                return (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={processing}
                    onClick={() => actions.setPurchaseMethod(m)}
                    className={cn(
                      'flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25 disabled:opacity-50',
                      on ? 'border-primary bg-primary/5 text-foreground' : 'border-border text-muted-foreground hover:border-primary/40',
                    )}
                  >
                    <MethodMark method={m} className="size-5 rounded-md text-[10px] [&_svg]:size-3" />
                    {c.methods[m].name}
                  </button>
                )
              })}
            </div>

            <MethodPanel
              key={method}
              method={method}
              purchase={purchase}
              processing={processing}
              onPay={pay}
              brand={brand}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">{g.demo}</p>
        <Link href="/checkout" className={cn(btnOutline, 'h-9 px-4 text-sm', processing && 'pointer-events-none opacity-50')}>
          {g.backToCheckout}
        </Link>
      </div>
    </div>
  )
}

function MethodPanel({
  method,
  purchase,
  processing,
  onPay,
  brand,
}: {
  method: PaymentMethodId
  purchase: Purchase
  processing: boolean
  onPay: () => void
  brand: string
}) {
  const { t } = useT()
  const g = t.pay
  const amount = usd(purchase.total)
  const [fields, setFields] = useState({ number: '', expiry: '', cvc: '', holder: '', email: '', password: '' })
  const [error, setError] = useState('')

  const set = (key: keyof typeof fields) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setFields((f) => ({ ...f, [key]: e.target.value }))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (processing) return
    if (method === 'card') {
      const digits = fields.number.replace(/\s/g, '')
      const valid =
        /^\d{13,19}$/.test(digits) &&
        /^\d{2}\s*\/\s*\d{2}$/.test(fields.expiry) &&
        /^\d{3,4}$/.test(fields.cvc) &&
        fields.holder.trim().length > 0
      if (!valid) return setError(g.card.error)
    }
    if (method === 'paypal' && (!EMAIL_PATTERN.test(fields.email.trim()) || !fields.password)) {
      return setError(g.paypal.error)
    }
    setError('')
    onPay()
  }

  const submitButton = (label: string) => (
    <button type="submit" disabled={processing} className={cn(btnPrimary, 'h-12 w-full')} style={{ backgroundColor: brand }}>
      {processing ? (
        <>
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          {g.processing}
        </>
      ) : (
        label
      )}
    </button>
  )

  return (
    <form onSubmit={submit} noValidate className="flex flex-1 flex-col gap-4" aria-busy={processing}>
      {(method === 'wechat' || method === 'alipay') && (
        <>
          <div className="mx-auto flex w-full max-w-[220px] flex-col items-center gap-3">
            <div className="aspect-square w-full rounded-2xl border border-border p-2">
              <QrCode seed={`${purchase.id}-${method}`} color={brand} label={g[method].scan} />
            </div>
          </div>
          <p className="text-center text-sm leading-relaxed text-muted-foreground">{g[method].scan}</p>
          {submitButton(g.scanDone)}
        </>
      )}

      {method === 'card' && (
        <>
          <Field id="card-number" label={g.card.number}>
            <input
              id="card-number"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="4242 4242 4242 4242"
              className={inputClass}
              value={fields.number}
              onChange={set('number')}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field id="card-expiry" label={g.card.expiry}>
              <input
                id="card-expiry"
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM / YY"
                className={inputClass}
                value={fields.expiry}
                onChange={set('expiry')}
              />
            </Field>
            <Field id="card-cvc" label={g.card.cvc}>
              <input
                id="card-cvc"
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder="123"
                className={inputClass}
                value={fields.cvc}
                onChange={set('cvc')}
              />
            </Field>
          </div>
          <Field id="card-holder" label={g.card.holder}>
            <input
              id="card-holder"
              autoComplete="cc-name"
              className={inputClass}
              value={fields.holder}
              onChange={set('holder')}
            />
          </Field>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {submitButton(g.card.submit(amount))}
        </>
      )}

      {method === 'paypal' && (
        <>
          <p className="text-sm leading-relaxed text-muted-foreground">{g.paypal.desc}</p>
          <Field id="paypal-email" label={g.paypal.email}>
            <input
              id="paypal-email"
              type="email"
              autoComplete="email"
              className={inputClass}
              value={fields.email}
              onChange={set('email')}
            />
          </Field>
          <Field id="paypal-password" label={g.paypal.password}>
            <input
              id="paypal-password"
              type="password"
              autoComplete="current-password"
              className={inputClass}
              value={fields.password}
              onChange={set('password')}
            />
          </Field>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {submitButton(g.paypal.submit(amount))}
        </>
      )}
    </form>
  )
}

function Success({ purchase }: { purchase: Purchase }) {
  const { t } = useT()
  const g = t.pay.success
  const c = t.checkout

  return (
    <Card className="flex flex-col gap-6 p-6 md:p-10">
      <div className="flex flex-col items-start gap-3">
        <span className="flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-balance text-3xl font-semibold tracking-tight">{g.title}</h1>
        <p className="text-pretty leading-relaxed text-muted-foreground">{g.desc}</p>
      </div>

      <dl className="flex flex-col divide-y divide-border rounded-2xl border border-border text-sm">
        {[
          [g.orderNo, purchase.id],
          [g.account, purchase.email],
          [g.method, c.methods[purchase.method].name],
          [g.paid, usd(purchase.total)],
        ].map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 px-4 py-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="break-all text-right font-medium">{value}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4 bg-primary/5 px-4 py-3">
          <dt className="flex items-center gap-2 text-primary">
            <Clock className="size-4" aria-hidden="true" />
            {g.eta}
          </dt>
          <dd className="text-right font-semibold text-primary">{g.etaValue}</dd>
        </div>
      </dl>

      <p className="text-sm leading-relaxed text-muted-foreground">{g.keep}</p>

      <div className="flex flex-wrap gap-3">
        <Link href="/signin" className={btnPrimary}>
          {g.signIn}
        </Link>
        <Link href="/" className={btnOutline}>
          {g.home}
        </Link>
      </div>
    </Card>
  )
}
