'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import {
  ArrowLeft,
  Camera,
  ChevronLeft,
  CircleCheck,
  ClipboardPaste,
  FileUp,
  House,
  LoaderCircle,
  Maximize2,
  Send,
} from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AppIcon, EmptyState, btnOutline, btnPrimary, inputClass } from '@/components/site/ui'
import { ExpiryText, useNow } from '@/components/console/shell'
import { useRouter } from 'next/navigation'
import { APP_IDS, APP_NAMES, regionName, type AppId } from '@/lib/data'
import { actions, deviceExpiry, isRestarting, useHydrated, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'

function PhoneScreen({ restarting }: { restarting: boolean }) {
  const { t } = useT()
  const s = useStore()
  const [open, setOpen] = useState<AppId | null>(null)
  const last = s.workflows.find((w) => w.app === open)

  return (
    <div className="w-full max-w-[320px] rounded-[2.75rem] bg-foreground p-3 shadow-[0_30px_70px_-30px_rgba(14,27,61,0.6)]">
      <div className="relative flex aspect-[9/19] flex-col overflow-hidden rounded-[2.2rem] bg-[#f3f5fa]">
        <div className="flex items-center justify-between px-6 pb-2 pt-4 font-mono text-[11px] text-foreground">
          <span>9:41</span>
          <span className="h-5 w-20 rounded-full bg-foreground" aria-hidden="true" />
          <span>5G</span>
        </div>

        {open ? (
          <div className="flex flex-1 flex-col">
            <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-2.5">
              <button
                type="button"
                onClick={() => setOpen(null)}
                className="inline-flex items-center rounded-md p-1 text-primary"
                aria-label={t.remote.home}
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <AppIcon app={open} className="size-6 rounded-md text-xs" />
              <span className="text-sm font-semibold">{APP_NAMES[open]}</span>
            </div>
            <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3 text-[13px] leading-relaxed">
              <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground">
                {last?.task ?? t.workflows[open].example.replace(/^[「“]|[」”]$/g, '')}
              </p>
              <p className="max-w-[90%] rounded-2xl rounded-bl-sm bg-card px-3 py-2 text-foreground shadow-sm">
                {open === 'claude' ? t.remote.claudeReply : t.remote.geminiReply}
              </p>
            </div>
            <div className="flex items-center gap-2 border-t border-border bg-card p-2.5">
              <span className="flex-1 rounded-full bg-muted px-3 py-2 text-xs text-muted-foreground">{t.remote.input}</span>
              <span
                className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground"
                aria-hidden="true"
              >
                <Send className="size-3.5" />
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col justify-between p-6">
            <ul className="grid grid-cols-4 gap-x-3 gap-y-5">
              {APP_IDS.map((app) => {
                const ready = s.apps.includes(app)
                return (
                  <li key={app}>
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => setOpen(app)}
                      className="flex w-full flex-col items-center gap-1.5 rounded-xl disabled:opacity-40"
                    >
                      <AppIcon app={app} className="size-14 rounded-2xl text-xl" />
                      <span className="text-[11px] font-medium">{APP_NAMES[app]}</span>
                      {!ready && <span className="sr-only">{t.remote.notConfigured}</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="mx-auto h-1 w-28 rounded-full bg-foreground/80" aria-hidden="true" />
          </div>
        )}

        {restarting && (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-foreground/85 p-8 text-center text-white"
          >
            <LoaderCircle className="size-7 animate-spin" aria-hidden="true" />
            <p className="font-medium">{t.dash.remote.restarting}</p>
            <p className="text-xs leading-relaxed text-white/70">{t.dash.remote.restartingDesc}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function WorkflowsPanel() {
  const { t } = useT()
  const d = t.dash.remote.workflows
  const s = useStore()
  const router = useRouter()

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-semibold">{d.title}</h3>
      {s.workflows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-input p-5 text-sm">
          <p className="font-medium">{d.empty}</p>
          <p className="mt-1 text-muted-foreground">{d.emptyDesc}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {s.workflows.slice(0, 6).map((w) => (
            <li key={w.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
              <AppIcon app={w.app} className="size-9 shrink-0 rounded-lg text-sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{w.task || APP_NAMES[w.app]}</p>
                <p className="truncate text-xs text-muted-foreground">{APP_NAMES[w.app]}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  actions.resumeWorkflow(w)
                  router.push('/workflow')
                }}
                className="shrink-0 rounded-full border border-border px-3 py-1 text-xs font-medium transition hover:bg-muted"
              >
                {d.resume}
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={() => {
          actions.startNewWorkflow(s.apps[0] ?? 'claude')
          router.push('/workflow')
        }}
        className={cn(btnOutline, 'self-start')}
      >
        {d.create}
      </button>
    </div>
  )
}

function ClipboardPanel() {
  const { t } = useT()
  const d = t.dash.remote.clipboard
  const [text, setText] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [sent, setSent] = useState(false)

  function send() {
    const value = text.trim()
    if (!value) return
    setHistory((h) => [value, ...h].slice(0, 5))
    setText('')
    setSent(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="font-semibold">{d.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{d.desc}</p>
      </div>
      <label htmlFor="clipboard-text" className="sr-only">
        {d.title}
      </label>
      <textarea
        id="clipboard-text"
        value={text}
        rows={5}
        onChange={(e) => {
          setText(e.target.value)
          setSent(false)
        }}
        placeholder={d.placeholder}
        className={cn(inputClass, 'h-auto min-h-32 resize-y py-2.5 leading-relaxed')}
      />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={send} disabled={!text.trim()} className={cn(btnPrimary, 'disabled:opacity-50')}>
          <ClipboardPaste aria-hidden="true" />
          {d.send}
        </button>
        {sent && (
          <span role="status" className="inline-flex items-center gap-1.5 text-sm text-success">
            <CircleCheck className="size-4" aria-hidden="true" />
            {d.sent}
          </span>
        )}
      </div>
      <div>
        <h4 className="mb-2 text-sm font-medium">{d.history}</h4>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">{d.historyEmpty}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {history.map((h, i) => (
              <li key={`${i}-${h}`} className="truncate rounded-lg bg-muted/70 px-3 py-2 text-sm">
                {h}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function FilesPanel() {
  const { t } = useT()
  const d = t.dash.remote.files
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<{ name: string; size: number }[]>([])

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="font-semibold">{d.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{d.desc}</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-label={d.pick}
        onChange={(e) => {
          const picked = Array.from(e.target.files ?? []).map((f) => ({ name: f.name, size: f.size }))
          setFiles((prev) => [...picked, ...prev].slice(0, 8))
          e.target.value = ''
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-input p-6 text-sm transition hover:border-primary hover:bg-primary/5"
      >
        <FileUp className="size-6 text-primary" aria-hidden="true" />
        <span className="font-medium">{d.pick}</span>
        <span className="text-xs text-muted-foreground">{d.hint}</span>
      </button>
      <div>
        <h4 className="mb-2 text-sm font-medium">{d.list}</h4>
        {files.length === 0 ? (
          <p className="text-sm text-muted-foreground">{d.empty}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {files.map((f, i) => (
              <li key={`${i}-${f.name}`} className="flex items-center justify-between gap-3 rounded-lg bg-muted/70 px-3 py-2 text-sm">
                <span className="min-w-0 truncate">{f.name}</span>
                <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                  {formatSize(f.size)}
                  <span className="text-success">{d.done}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function DevicePanel({ restarting, now }: { restarting: boolean; now: number }) {
  const { t, lang } = useT()
  const d = t.dash.remote.device
  const s = useStore()
  const region = regionName(s.workstation?.region, lang)
  const name = s.deviceName ?? t.dash.device.defaultName(region)
  const expiry = deviceExpiry(s) ?? now

  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-semibold">{d.title}</h3>
      <dl className="flex flex-col divide-y divide-border rounded-xl border border-border text-sm">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-muted-foreground">{d.name}</dt>
          <dd className="truncate font-medium">{name}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-muted-foreground">{d.region}</dt>
          <dd className="font-medium">{region}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-muted-foreground">{d.network}</dt>
          <dd className="font-medium">{d.networkValue(region)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-muted-foreground">{d.status}</dt>
          <dd>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                restarting ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success',
              )}
            >
              <span className={cn('size-1.5 rounded-full', restarting ? 'animate-pulse bg-warning' : 'bg-success')} aria-hidden="true" />
              {restarting ? t.dash.device.statuses.restarting : t.dash.device.statuses.online}
            </span>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-muted-foreground">{d.expires}</dt>
          <dd className="text-right">
            <ExpiryText expiresAt={expiry} now={now} />
          </dd>
        </div>
      </dl>
    </div>
  )
}

export function RemoteScreen() {
  const { t, lang } = useT()
  const d = t.dash.remote
  const s = useStore()
  const hydrated = useHydrated()
  const now = useNow()
  const stageRef = useRef<HTMLDivElement>(null)
  const [shot, setShot] = useState(false)
  const [screenKey, setScreenKey] = useState(0)

  if (!hydrated) {
    return (
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 md:px-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          {t.common.loading}
        </div>
      </main>
    )
  }

  if (!s.workstation) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 md:px-6">
        <EmptyState title={t.ws.empty} desc={t.ws.emptyDesc} href="/choose" cta={t.hero.primary} />
      </main>
    )
  }

  const region = regionName(s.workstation.region, lang)
  const name = s.deviceName ?? t.dash.device.defaultName(region)
  const restarting = isRestarting(s, now)

  const toolButton =
    'inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 text-sm text-white transition hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-white/40 outline-none'

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6 md:py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/workstations" className={cn(btnOutline, 'h-10 px-4')}>
            <ArrowLeft aria-hidden="true" />
            {d.back}
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold leading-tight">{name}</h1>
            <p className="text-xs text-muted-foreground">{region}</p>
          </div>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium',
            restarting ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success',
          )}
        >
          <span className={cn('size-1.5 rounded-full', restarting ? 'animate-pulse bg-warning' : 'bg-success')} aria-hidden="true" />
          {restarting ? d.restarting : d.connected}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-label={d.title} className="flex flex-col overflow-hidden rounded-3xl bg-foreground">
          <div ref={stageRef} className="flex flex-1 items-center justify-center bg-foreground p-6 md:p-10">
            <PhoneScreen key={screenKey} restarting={restarting} />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 border-t border-white/10 px-4 py-3.5">
            <button type="button" onClick={() => setScreenKey((k) => k + 1)} className={toolButton}>
              <House className="size-4" aria-hidden="true" />
              {d.toolbar.home}
            </button>
            <button
              type="button"
              onClick={() => {
                setShot(true)
                setTimeout(() => setShot(false), 1600)
              }}
              className={toolButton}
            >
              <Camera className="size-4" aria-hidden="true" />
              {shot ? t.dash.common.saved : d.toolbar.shot}
            </button>
            <button type="button" onClick={() => stageRef.current?.requestFullscreen?.()} className={toolButton}>
              <Maximize2 className="size-4" aria-hidden="true" />
              {d.toolbar.fullscreen}
            </button>
          </div>
        </section>

        <aside className="rounded-3xl border border-border bg-card p-4 md:p-5">
          <Tabs defaultValue="workflows" className="gap-5">
            <TabsList className="grid h-auto w-full grid-cols-4">
              <TabsTrigger value="workflows" className="py-2">{d.tabs.workflows}</TabsTrigger>
              <TabsTrigger value="clipboard" className="py-2">{d.tabs.clipboard}</TabsTrigger>
              <TabsTrigger value="files" className="py-2">{d.tabs.files}</TabsTrigger>
              <TabsTrigger value="device" className="py-2">{d.tabs.device}</TabsTrigger>
            </TabsList>
            <TabsContent value="workflows">
              <WorkflowsPanel />
            </TabsContent>
            <TabsContent value="clipboard">
              <ClipboardPanel />
            </TabsContent>
            <TabsContent value="files">
              <FilesPanel />
            </TabsContent>
            <TabsContent value="device">
              <DevicePanel restarting={restarting} now={now} />
            </TabsContent>
          </Tabs>
        </aside>
      </div>
    </main>
  )
}
