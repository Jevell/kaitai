'use client'

import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Copy, ExternalLink, Eye, EyeOff, KeyRound, Smartphone } from 'lucide-react'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { inputClass } from '@/components/site/ui'
import { flatOutline, flatPrimary, useCopy } from '@/components/flow/remote-tools/shared'
import { actions, useHydrated, useStore, useT } from '@/lib/store'
import { MAX_KEY, MIN_KEY, keyDigest, mobileUrl, newToken } from '@/lib/mobile'
import { cn } from '@/lib/utils'

function KeyForm({
  submitLabel,
  onSubmit,
  onCancel,
}: {
  submitLabel: string
  onSubmit: (key: string) => Promise<void>
  onCancel?: () => void
}) {
  const { t } = useT()
  const m = t.dash.mobile
  const [value, setValue] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const key = value.trim()
    if (key.length < MIN_KEY) {
      setError(true)
      return
    }
    setBusy(true)
    await onSubmit(key)
    setBusy(false)
    setValue('')
  }

  return (
    <form onSubmit={submit} className="space-y-2.5">
      <label htmlFor="mobile-key" className="block text-sm font-medium">
        {m.keyLabel}
      </label>
      <div className="flex flex-wrap items-start gap-2">
        <div className="relative min-w-0 flex-1 basis-56">
          <KeyRound
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="mobile-key"
            type={visible ? 'text' : 'password'}
            autoComplete="off"
            value={value}
            maxLength={MAX_KEY}
            placeholder={m.keyPlaceholder}
            aria-invalid={error}
            aria-describedby="mobile-key-hint"
            onChange={(e) => {
              setValue(e.target.value)
              setError(false)
            }}
            className={cn(inputClass, 'h-10 rounded-lg pl-9 pr-10', error && 'border-destructive')}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? m.hide : m.show}
            className="absolute right-1.5 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
          </button>
        </div>
        <button type="submit" disabled={busy} className={flatPrimary}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={flatOutline}>
            {t.dash.common.cancel}
          </button>
        )}
      </div>
      <p id="mobile-key-hint" role={error ? 'alert' : undefined} className={cn('text-xs', error ? 'text-destructive' : 'text-muted-foreground')}>
        {error ? m.tooShort : m.keyHint}
      </p>
    </form>
  )
}

export function MobileAccess({ deviceId }: { deviceId: string }) {
  const { t } = useT()
  const m = t.dash.mobile
  const s = useStore()
  const hydrated = useHydrated()
  const { copied, copy } = useCopy()
  const [open, setOpen] = useState(false)
  const [changing, setChanging] = useState(false)
  const [disableOpen, setDisableOpen] = useState(false)
  const [notice, setNotice] = useState(false)
  const [revealKey, setRevealKey] = useState(false)

  if (!s.workstation) return null

  const access = s.mobile[deviceId] ?? { enabled: false, token: '', digest: '', key: '', updatedAt: null }
  const enabled = access.enabled && !!access.token
  const url =
    enabled && hydrated ? mobileUrl(window.location.origin, access.token, s.workstation.region, access.digest) : ''

  async function generate(key: string) {
    const token = newToken()
    const digest = await keyDigest(token, key)
    actions.enableMobile(deviceId, { token, digest, key })
    setChanging(false)
    setNotice(changing)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={enabled ? m.enabled : undefined}
        className={cn(
          flatOutline,
          enabled && 'border-success/40 bg-success/10 text-success hover:bg-success/15',
        )}
      >
        <Smartphone aria-hidden="true" />
        {m.title}
        {enabled && <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />}
        {enabled && <span className="sr-only">{m.enabled}</span>}
      </button>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) {
            setChanging(false)
            setNotice(false)
            setRevealKey(false)
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex flex-wrap items-center gap-2 text-base font-semibold">
              {m.title}
              {enabled && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
                  <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                  {m.enabled}
                </span>
              )}
            </DialogTitle>
            <DialogDescription className="leading-relaxed">{m.desc}</DialogDescription>
          </DialogHeader>

          {!enabled ? (
          <KeyForm submitLabel={m.generate} onSubmit={generate} />
        ) : (
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <figure className="flex shrink-0 flex-col items-center gap-2 self-center sm:self-start">
              <div className="rounded-xl border border-border bg-white p-3">
                {url && <QRCodeSVG value={url} size={148} level="M" fgColor="#0e1b3d" bgColor="#ffffff" title={m.qrAlt} />}
              </div>
              <figcaption className="text-center text-xs leading-relaxed text-muted-foreground">
                <span className="block font-medium text-foreground">{m.qrTitle}</span>
                {m.qrHint}
              </figcaption>
            </figure>

            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <label htmlFor="mobile-link" className="block text-sm font-medium">
                  {m.link}
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    id="mobile-link"
                    readOnly
                    value={url}
                    onFocus={(e) => e.currentTarget.select()}
                    className={cn(inputClass, 'h-10 min-w-0 flex-1 basis-56 rounded-lg font-mono text-xs')}
                  />
                  <button type="button" onClick={() => copy('mobile-link', url)} className={flatOutline}>
                    {copied === 'mobile-link' ? (
                      <Check aria-hidden="true" />
                    ) : (
                      <Copy aria-hidden="true" />
                    )}
                    {copied === 'mobile-link' ? m.copied : m.copy}
                  </button>
                  <a href={url} target="_blank" rel="noreferrer" className={flatOutline}>
                    <ExternalLink aria-hidden="true" />
                    {m.preview}
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-muted/60 px-3.5 py-2.5 text-sm">
                <span className="text-muted-foreground">{m.currentKey}</span>
                <code className="font-mono font-medium tracking-wide">
                  {revealKey ? access.key : '•'.repeat(Math.min(access.key.length, 12))}
                </code>
                <button
                  type="button"
                  onClick={() => setRevealKey((v) => !v)}
                  aria-label={revealKey ? m.hide : m.show}
                  className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-card hover:text-foreground"
                >
                  {revealKey ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                </button>
              </div>

              {notice && !changing && (
                <p role="status" className="text-sm text-success">
                  {m.changed}
                </p>
              )}

              {changing ? (
                <div className="space-y-2">
                  <KeyForm submitLabel={m.update} onSubmit={generate} onCancel={() => setChanging(false)} />
                  <p className="text-xs text-muted-foreground">{m.changeHint}</p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNotice(false)
                      setChanging(true)
                    }}
                    className={flatOutline}
                  >
                    {m.changeKey}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDisableOpen(true)}
                    className={cn(flatOutline, 'text-destructive hover:bg-destructive/10')}
                  >
                    {m.disable}
                  </button>
                </div>
              )}

              <p className="text-xs leading-relaxed text-muted-foreground">{m.tip}</p>
            </div>
          </div>
        )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={disableOpen} onOpenChange={setDisableOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{m.disableTitle}</AlertDialogTitle>
            <AlertDialogDescription>{m.disableDesc}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.dash.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setDisableOpen(false)
                setChanging(false)
                actions.disableMobile(deviceId)
              }}
            >
              {m.disableConfirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
