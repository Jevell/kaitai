'use client'

import { useState } from 'react'
import { CircleCheck, Eye, EyeOff } from 'lucide-react'
import { Card, Field, btnPrimary, inputClass } from '@/components/site/ui'
import { ConsoleHeading } from '@/components/console/shell'
import { useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'

export function SettingsView() {
  const { t } = useT()
  const d = t.dash.settings
  const s = useStore()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setSuccess(false)
    if (!current) return setError(d.errCurrent)
    if (next.length < 8) return setError(d.errShort)
    if (next !== confirm) return setError(d.errMismatch)
    if (next === current) return setError(d.errSame)
    setError('')
    setCurrent('')
    setNext('')
    setConfirm('')
    setSuccess(true)
  }

  const type = show ? 'text' : 'password'

  return (
    <>
      <ConsoleHeading title={d.title} desc={d.desc} />

      <div className="flex max-w-2xl flex-col gap-6">
        <Card className="flex flex-col gap-3">
          <h2 className="font-semibold">{d.accountTitle}</h2>
          <dl className="flex items-center justify-between gap-4 rounded-xl bg-muted/60 px-4 py-3 text-sm">
            <dt className="text-muted-foreground">{d.email}</dt>
            <dd className="truncate font-medium">{s.user?.email}</dd>
          </dl>
        </Card>

        <Card>
          <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold">{d.passwordTitle}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{d.passwordDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
              >
                {show ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                {show ? d.hide : d.show}
              </button>
            </div>

            <Field id="pw-current" label={d.current}>
              <input
                id="pw-current"
                type={type}
                autoComplete="current-password"
                value={current}
                onChange={(e) => {
                  setCurrent(e.target.value)
                  setError('')
                }}
                className={inputClass}
              />
            </Field>
            <Field id="pw-next" label={d.next}>
              <input
                id="pw-next"
                type={type}
                autoComplete="new-password"
                value={next}
                onChange={(e) => {
                  setNext(e.target.value)
                  setError('')
                }}
                className={inputClass}
              />
              <p className="text-xs text-muted-foreground">{d.hint}</p>
            </Field>
            <Field id="pw-confirm" label={d.confirm}>
              <input
                id="pw-confirm"
                type={type}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value)
                  setError('')
                }}
                className={inputClass}
              />
            </Field>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {success && (
              <p role="status" className="flex items-center gap-2 rounded-xl bg-success/10 px-4 py-3 text-sm text-success">
                <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
                {d.success}
              </p>
            )}
            <button type="submit" className={cn(btnPrimary, 'self-start')}>
              {d.submit}
            </button>
          </form>
        </Card>
      </div>
    </>
  )
}
