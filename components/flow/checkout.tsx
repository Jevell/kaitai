'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, Info, ShieldCheck } from 'lucide-react'
import { PAYMENT_METHODS, type PaymentMethodId } from '@/lib/data'
import { useOrder } from '@/lib/order'
import { actions, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Card, DemoNotice, Field, PageHeading, PageShell, btnGhost, btnPrimary, inputClass } from '@/components/site/ui'
import { AppIcon } from '@/components/site/ui'
import { MethodMark } from './method-mark'

const usd = (n: number) => `$${n}`
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Checkout() {
  const { t, lang } = useT()
  const c = t.checkout
  const p = t.home.pricing
  const router = useRouter()
  const { region, term, needMember, planInfo, device, total } = useOrder()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [method, setMethod] = useState<PaymentMethodId | null>(null)
  const [errors, setErrors] = useState<{ email?: string; password?: string; method?: string }>({})

  const termLabel = term === 'month' ? p.month : p.quarter

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const next: typeof errors = {}
    if (!EMAIL_PATTERN.test(email.trim())) next.email = c.errEmail
    if (password.length < 8) next.password = c.errPassword
    if (!method) next.method = c.errMethod
    setErrors(next)
    if (Object.keys(next).length || !method) return

    // The password is only used to create the backend account; it is never kept in client storage.
    actions.placeOrder({ email: email.trim(), method, region: region.id, total })
    router.push('/pay')
  }

  return (
    <PageShell width="lg">
      <PageHeading eyebrow={t.common.step(2, 2)} title={c.title} desc={c.desc} />
      <DemoNotice />
      <form onSubmit={submit} noValidate className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-semibold">{c.orderTitle}</h2>
              <Link href="/choose" className={cn(btnGhost, 'h-8 px-2 text-primary')}>
                {c.edit}
              </Link>
            </div>
            <dl className="flex flex-col divide-y divide-border text-sm">
              <Row label={c.rows.location} value={`${region.name[lang]} · ${region.code}`} />
              <Row label={c.rows.device} value={`${t.choose.deviceValue} · ${t.choose.networkValue(region.name[lang])}`} />
              <Row label={c.rows.term} value={termLabel} />
              <Row label={c.rows.assist} value={needMember ? c.assistYes : c.assistNo} />
              {needMember && (
                <>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">{c.rows.app}</dt>
                    <dd className="flex items-center gap-2 text-right font-medium">
                      <AppIcon app="claude" className="size-6 rounded-md text-xs" />
                      {c.appName}
                    </dd>
                  </div>
                  <Row label={c.rows.plan} value={c.planValue(planInfo.name)} />
                </>
              )}
            </dl>
          </Card>

          <Card className="flex flex-col gap-4">
            <div>
              <h2 className="font-semibold">{c.accountTitle}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.accountDesc}</p>
            </div>
            <Field id="checkout-email" label={c.email}>
              <input
                id="checkout-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                className={inputClass}
                placeholder={c.emailPlaceholder}
                value={email}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && (
                <p id="checkout-email-error" role="alert" className="text-sm text-destructive">
                  {errors.email}
                </p>
              )}
            </Field>
            <Field id="checkout-password" label={c.password}>
              <div className="relative">
                <input
                  id="checkout-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={cn(inputClass, 'pr-11')}
                  placeholder={c.passwordPlaceholder}
                  value={password}
                  aria-invalid={!!errors.password}
                  aria-describedby="checkout-password-hint"
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? c.hide : c.show}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25"
                >
                  {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                </button>
              </div>
              <p
                id="checkout-password-hint"
                role={errors.password ? 'alert' : undefined}
                className={cn('text-sm', errors.password ? 'text-destructive' : 'text-muted-foreground')}
              >
                {errors.password ?? c.passwordHint}
              </p>
            </Field>
          </Card>

          <Card className="flex flex-col gap-4">
            <div>
              <h2 id="method-title" className="font-semibold">
                {c.methodTitle}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{c.methodDesc}</p>
            </div>
            <div role="radiogroup" aria-labelledby="method-title" className="grid gap-2.5 sm:grid-cols-2">
              {PAYMENT_METHODS.map((m) => {
                const on = method === m
                return (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      setMethod(m)
                      setErrors((x) => ({ ...x, method: undefined }))
                    }}
                    className={cn(
                      'flex items-center gap-3 rounded-2xl border-2 bg-card p-3.5 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/25',
                      on ? 'border-primary shadow-[0_12px_28px_-16px_rgb(36_83_224/0.6)]' : 'border-transparent ring-1 ring-border hover:ring-primary/40',
                    )}
                  >
                    <MethodMark method={m} />
                    <span className="flex flex-1 flex-col">
                      <span className="text-sm font-semibold text-foreground">{c.methods[m].name}</span>
                      <span className="text-xs text-muted-foreground">{c.methods[m].hint}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn('flex size-4 shrink-0 items-center justify-center rounded-full border', on ? 'border-primary' : 'border-input')}
                    >
                      <span className={cn('size-2 rounded-full bg-primary transition-transform', on ? 'scale-100' : 'scale-0')} />
                    </span>
                  </button>
                )
              })}
            </div>
            {errors.method && (
              <p role="alert" className="text-sm text-destructive">
                {errors.method}
              </p>
            )}
          </Card>
        </div>

        <div className="flex h-fit flex-col gap-5 lg:sticky lg:top-24">
        <Card className="flex flex-col gap-3 border-amber-300/60 bg-amber-50/60">
          <h2 className="flex items-center gap-2 font-semibold">
            <Info className="size-4 text-amber-600" aria-hidden="true" />
            {c.notesTitle}
          </h2>
          <ol className="flex flex-col gap-2.5 text-sm leading-relaxed text-foreground/80">
            {[...c.notes, ...(needMember ? [c.notesMember] : [])].map((note, i) => (
              <li key={note} className="flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-xs font-semibold text-amber-700"
                >
                  {i + 1}
                </span>
                {note}
              </li>
            ))}
          </ol>
        </Card>

        <aside className="relative flex flex-col gap-5 overflow-hidden rounded-[2rem] bg-foreground p-6 text-background md:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/40 blur-3xl"
          />
          <p className="relative text-sm font-semibold text-background/70">{c.totalTitle}</p>
          <dl className="relative flex flex-col gap-3 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-background/70">{p.lineDevice(region.name[lang], termLabel)}</dt>
              <dd className="font-semibold tabular-nums">{usd(device)}</dd>
            </div>
            {needMember ? (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-background/70">
                  {p.lineMember(planInfo.name)}
                  <span className="block text-xs text-background/50">{p.billedMonthly}</span>
                </dt>
                <dd className="font-semibold tabular-nums">{usd(planInfo.monthly)}</dd>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-background/50">{p.noMember}</p>
            )}
          </dl>
          <div className="relative border-t border-background/15 pt-5">
            <p className="text-xs text-background/60">{p.dueNow}</p>
            <p className="mt-1 text-5xl font-semibold tracking-tight tabular-nums">{usd(total)}</p>
          </div>
          <button type="submit" className={cn(btnPrimary, 'relative h-12 w-full')}>
            {c.submit(usd(total))}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
          <p className="relative flex items-center justify-center gap-1.5 text-center text-xs text-background/50">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            {c.redirectNote}
          </p>
        </aside>
        </div>
      </form>
    </PageShell>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  )
}
