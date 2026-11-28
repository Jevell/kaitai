'use client'

import { useState } from 'react'
import { Check, CircleCheck, Copy, LoaderCircle, MonitorCog, Plus, ShieldCheck, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { inputClass } from '@/components/site/ui'
import { daysLeft, useDateFormat, useNow, usd } from '@/components/console/shell'
import { BRIDGE_MONTHLY, bridgePrice } from '@/lib/data'
import { actions, deviceExpiry, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'
import { FlowSteps, PanelHeader, Section, flatInput, flatOutline, flatPrimary, useCopy } from './shared'

function ActivateDialog({
  open,
  onOpenChange,
  days,
  price,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  days: number
  price: number
}) {
  const { t } = useT()
  const d = t.dash.remote.bridge
  const dlg = d.dialog

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{dlg.title}</DialogTitle>
          <DialogDescription>{dlg.desc}</DialogDescription>
        </DialogHeader>
        <dl className="flex flex-col divide-y divide-border rounded-xl border border-border text-sm">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <dt className="text-muted-foreground">{dlg.rate}</dt>
            <dd className="font-medium">{d.monthly(usd(BRIDGE_MONTHLY))}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <dt className="text-muted-foreground">{dlg.days}</dt>
            <dd className="font-medium">{dlg.daysValue(days)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <dt className="font-medium">{dlg.total}</dt>
            <dd className="text-lg font-semibold">{usd(price)}</dd>
          </div>
        </dl>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {dlg.follow} {dlg.method}
        </p>
        <button
          type="button"
          className={cn(flatPrimary, 'h-10 w-full')}
          onClick={() => {
            actions.activateBridge(price)
            onOpenChange(false)
          }}
        >
          {dlg.confirm(usd(price))}
        </button>
      </DialogContent>
    </Dialog>
  )
}

function Intro() {
  const { t } = useT()
  const d = t.dash.remote.bridge
  const s = useStore()
  const now = useNow(60_000)
  const [open, setOpen] = useState(false)
  const expiry = deviceExpiry(s)
  const days = expiry ? Math.max(daysLeft(expiry, now), 0) : 0
  const price = bridgePrice(days)

  return (
    <>
      <ul className="flex flex-col gap-2">
        {d.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-sm leading-relaxed">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            {f}
          </li>
        ))}
      </ul>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border p-4">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold">{d.priceTitle}</h4>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-tight">{usd(price)}</span>
            <span className="text-sm text-muted-foreground">{d.remaining(days)}</span>
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            {d.priceDesc} {d.monthly(usd(BRIDGE_MONTHLY))}
          </p>
        </div>
        <button type="button" disabled={days <= 0} onClick={() => setOpen(true)} className={cn(flatPrimary, 'h-10 px-5')}>
          {d.activate(usd(price))}
        </button>
      </section>

      <FlowSteps steps={d.steps} />
      <ActivateDialog open={open} onOpenChange={setOpen} days={days} price={price} />
    </>
  )
}

function Field({ id, label, children, className }: { id: string; label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[13px] font-medium">
        {label}
      </label>
      {children}
    </div>
  )
}

function ConfigForm() {
  const { t } = useT()
  const d = t.dash.remote.bridge
  const f = d.form
  const s = useStore()
  const { copied, copy } = useCopy()
  const [token, setToken] = useState('')
  const [host, setHost] = useState(s.bridge.host)
  const [port, setPort] = useState(s.bridge.port)
  const [username, setUsername] = useState(s.bridge.username)
  const [password, setPassword] = useState('')
  const [projects, setProjects] = useState<string[]>(s.bridge.projects.length ? s.bridge.projects : [''])
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [url, setUrl] = useState<string | null>(null)

  const slug = (s.purchase?.id ?? 'device').toLowerCase()
  const connectUrl = `https://bridge.kaitai.app/mcp/${slug}`

  function loadSaved() {
    setError(null)
    if (!s.bridge.configured) return setNotice(f.loadNone)
    setHost(s.bridge.host)
    setPort(s.bridge.port)
    setUsername(s.bridge.username)
    setProjects(s.bridge.projects.length ? s.bridge.projects : [''])
    setNotice(f.loaded)
  }

  function getUrl() {
    setNotice(null)
    if (token.trim().length < 8) return setError(f.errors.token)
    setError(null)
    setUrl(connectUrl)
  }

  function save() {
    setNotice(null)
    const cleaned = Array.from(new Set(projects.map((p) => p.trim()).filter(Boolean)))
    if (token.trim().length < 8) return setError(f.errors.token)
    if (!host.trim() || !port.trim()) return setError(f.errors.host)
    if (!username.trim() || !password) return setError(f.errors.auth)
    if (cleaned.length === 0) return setError(f.errors.project)
    setError(null)
    setSaving(true)
    setTimeout(() => {
      actions.saveBridge({ host: host.trim(), port: port.trim(), username: username.trim(), projects: cleaned })
      setProjects(cleaned)
      setUrl(connectUrl)
      setSaving(false)
      setNotice(f.saved)
    }, 1200)
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
    >
      <Section title={f.credTitle}>
        <Field id="bridge-token" label={f.token}>
          <input
            id="bridge-token"
            type="password"
            autoComplete="new-password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder={f.tokenPh}
            className={cn(inputClass, flatInput)}
          />
        </Field>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={loadSaved} className={flatOutline}>
            {f.load}
          </button>
          <button type="button" onClick={getUrl} className={flatOutline}>
            {f.getUrl}
          </button>
        </div>
        {url && (
          <div className="mt-3 rounded-lg bg-muted/60 p-3">
            <p className="text-[13px] font-medium">{f.urlTitle}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate font-mono text-[13px]">{url}</code>
              <button type="button" onClick={() => copy('bridge-url', url)} className={cn(flatOutline, 'h-8 px-3')}>
                {copied === 'bridge-url' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                {copied === 'bridge-url' ? t.dash.remote.common.copied : t.dash.remote.common.copy}
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{f.urlHint}</p>
          </div>
        )}
      </Section>

      <Section title={f.pcTitle}>
        <div className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_110px]">
            <Field id="bridge-host" label={f.ip}>
              <input id="bridge-host" value={host} onChange={(e) => setHost(e.target.value)} inputMode="decimal" autoComplete="off" className={cn(inputClass, flatInput)} />
            </Field>
            <Field id="bridge-port" label={f.port}>
              <input id="bridge-port" value={port} onChange={(e) => setPort(e.target.value.replace(/\D/g, ''))} inputMode="numeric" className={cn(inputClass, flatInput)} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
          <Field id="bridge-user" label={f.user}>
            <input id="bridge-user" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" className={cn(inputClass, flatInput)} />
          </Field>
          <Field id="bridge-pass" label={f.pass}>
            <input id="bridge-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" className={cn(inputClass, flatInput)} />
          </Field>
          </div>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{f.pcHint}</p>
      </Section>

      <Section title={f.projTitle} desc={f.projDesc}>
        <ul className="flex flex-col gap-2">
          {projects.map((p, i) => (
            <li key={i} className="flex items-center gap-2">
              <label htmlFor={`bridge-project-${i}`} className="sr-only">
                {f.projTitle} {i + 1}
              </label>
              <input
                id={`bridge-project-${i}`}
                value={p}
                onChange={(e) => setProjects((list) => list.map((x, j) => (j === i ? e.target.value : x)))}
                placeholder={f.projPh}
                autoComplete="off"
                className={cn(inputClass, flatInput, 'font-mono')}
              />
              {projects.length > 1 && (
                <button
                  type="button"
                  onClick={() => setProjects((list) => list.filter((_, j) => j !== i))}
                  aria-label={f.removeProj(p || String(i + 1))}
                  className={cn(flatOutline, 'w-10 px-0')}
                >
                  <X aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setProjects((list) => [...list, ''])} className={cn(flatOutline, 'mt-3')}>
          <Plus aria-hidden="true" />
          {f.addProj}
        </button>
      </Section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={saving} className={cn(flatPrimary, 'h-10 px-5')}>
          {saving && <LoaderCircle className="animate-spin" aria-hidden="true" />}
          {saving ? f.saving : f.save}
        </button>
        <span className="text-[13px] text-muted-foreground">{f.saveHint}</span>
      </div>
      <p className="-mt-2 text-xs text-muted-foreground">{f.secretNote}</p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="inline-flex items-center gap-1.5 text-sm text-success">
          <CircleCheck className="size-4" aria-hidden="true" />
          {notice}
        </p>
      )}
    </form>
  )
}

export function BridgePanel() {
  const { t } = useT()
  const d = t.dash.remote.bridge
  const s = useStore()
  const fmt = useDateFormat()
  const expiry = deviceExpiry(s)

  return (
    <div className="flex flex-col gap-5">
      <PanelHeader icon={MonitorCog} title={`${d.name} · ${d.nameEn}`} desc={`${d.tagline}。${d.desc}`} />
      {s.bridge.active ? (
        <>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-success/10 px-3.5 py-3 text-sm text-success">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <ShieldCheck className="size-4" aria-hidden="true" />
              {d.active}
            </span>
            {expiry && <span className="text-success/80">{d.follows(fmt.date(expiry))}</span>}
          </p>
          <FlowSteps steps={d.steps} />
          <ConfigForm />
        </>
      ) : (
        <Intro />
      )}
    </div>
  )
}
