'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Camera,
  ChevronLeft,
  ClipboardPaste,
  Clapperboard,
  Code2,
  FlaskConical,
  House,
  LoaderCircle,
  Maximize2,
  MonitorCog,
  Send,
} from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AppIcon, EmptyState, btnOutline } from '@/components/site/ui'
import { useNow } from '@/components/console/shell'
import { BridgePanel } from '@/components/flow/remote-tools/bridge-panel'
import { ClipboardPanel } from '@/components/flow/remote-tools/clipboard-panel'
import { CodingPanel } from '@/components/flow/remote-tools/coding-panel'
import { ResearchPanel } from '@/components/flow/remote-tools/research-panel'
import { VideoPanel } from '@/components/flow/remote-tools/video-panel'
import { APP_IDS, APP_NAMES, regionName, type AppId, type RegionId } from '@/lib/data'
import { isRestarting, useHydrated, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'

function HomeBar({ onHome }: { onHome: () => void }) {
  const { t } = useT()
  const startY = useRef<number | null>(null)

  return (
    <button
      type="button"
      aria-label={t.remote.home}
      onClick={onHome}
      onPointerDown={(e) => {
        startY.current = e.clientY
      }}
      onPointerUp={(e) => {
        if (startY.current !== null && startY.current - e.clientY > 24) onHome()
        startY.current = null
      }}
      onPointerCancel={() => {
        startY.current = null
      }}
      className="mx-auto flex h-7 w-44 shrink-0 touch-none items-center justify-center outline-none"
    >
      <span className="h-1 w-28 rounded-full bg-foreground/80" aria-hidden="true" />
    </button>
  )
}

export function PhoneScreen({
  restarting,
  variant = 'framed',
  apps,
}: {
  restarting: boolean
  variant?: 'framed' | 'bare'
  apps?: AppId[]
}) {
  const { t } = useT()
  const s = useStore()
  const [open, setOpen] = useState<AppId | null>(null)
  const last = s.workflows.find((w) => w.app === open)
  const readyApps = apps ?? s.apps

  return (
    <div
      className={cn(
        'bg-white/10 ring-1 ring-white/15',
        variant === 'bare'
          ? 'h-full w-full max-w-[430px] rounded-[2rem] p-1.5'
          : 'aspect-[9/18.6] h-full max-h-[820px] max-w-full rounded-[2.5rem] p-2.5',
      )}
    >
      <div
        className={cn(
          'relative flex h-full flex-col overflow-hidden bg-[#f3f5fa] text-foreground',
          variant === 'bare' ? 'rounded-[1.65rem]' : 'rounded-[2.2rem]',
        )}
      >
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
            <div className="bg-card pb-1">
              <HomeBar onHome={() => setOpen(null)} />
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col justify-between p-4">
            <ul className="grid grid-cols-4 gap-x-2 gap-y-4">
              {APP_IDS.map((app) => {
                const ready = readyApps.includes(app)
                return (
                  <li key={app}>
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => setOpen(app)}
                      className="flex w-full flex-col items-center gap-1.5 rounded-xl disabled:opacity-40"
                    >
                      <AppIcon app={app} className="size-11 rounded-xl text-lg" />
                      <span className="text-[11px] font-medium">{APP_NAMES[app]}</span>
                      {!ready && <span className="sr-only">{t.remote.notConfigured}</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
            <HomeBar onHome={() => setOpen(null)} />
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

const BASE_LATENCY: Record<RegionId, number> = { jp: 42, my: 58, de: 168, uk: 152, us: 176 }

export function ConnectionBadge({ region, restarting, label }: { region: RegionId; restarting: boolean; label: string }) {
  const base = BASE_LATENCY[region]
  const [ms, setMs] = useState(base)

  useEffect(() => {
    if (restarting) return
    const timer = setInterval(() => {
      const jitter = Math.round((Math.random() - 0.5) * base * 0.16)
      setMs(Math.max(8, base + jitter))
    }, 2000)
    return () => clearInterval(timer)
  }, [base, restarting])

  const slow = ms >= 150
  const tone = restarting || slow ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'
  const dot = restarting || slow ? 'bg-warning' : 'bg-success'

  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium', tone)}>
      <span className={cn('size-1.5 rounded-full', restarting && 'animate-pulse', dot)} aria-hidden="true" />
      {label}
      {!restarting && (
        <>
          <span aria-hidden="true" className="opacity-40">
            |
          </span>
          <span className="font-mono tabular-nums" aria-label={`${ms} ms`}>
            {ms} ms
          </span>
        </>
      )}
    </span>
  )
}

const tabs = [
  { id: 'clipboard', icon: ClipboardPaste },
  { id: 'coding', icon: Code2 },
  { id: 'research', icon: FlaskConical },
  { id: 'video', icon: Clapperboard },
  { id: 'bridge', icon: MonitorCog },
] as const

const panelScroll = 'min-h-0 flex-1 overflow-y-auto overscroll-contain lg:-mr-2 lg:pr-2'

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
    'inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 text-sm text-white transition hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-white/40 outline-none lg:h-auto lg:w-full lg:flex-col lg:gap-0.5 lg:rounded-lg lg:px-0.5 lg:py-1.5 lg:text-[10px] lg:leading-tight'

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
        <ConnectionBadge
          region={s.workstation.region}
          restarting={restarting}
          label={restarting ? d.restarting : d.connected}
        />
      </div>

      <div className="grid gap-6 lg:h-[calc(100dvh-13rem)] lg:min-h-[520px] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-[minmax(0,1fr)]">
        <section
          aria-label={d.title}
          className="flex min-h-0 flex-col overflow-hidden rounded-2xl bg-foreground lg:flex-row"
        >
          <div
            ref={stageRef}
            className="order-1 flex h-[560px] min-h-0 items-center justify-center bg-foreground p-4 lg:order-2 lg:h-auto lg:flex-1 lg:p-3"
          >
            <PhoneScreen key={screenKey} restarting={restarting} />
          </div>
          <div className="order-2 flex shrink-0 flex-wrap items-center justify-center gap-2 border-t border-white/10 px-4 py-3 lg:order-1 lg:w-[52px] lg:flex-col lg:justify-center lg:gap-2 lg:border-r lg:border-t-0 lg:px-1.5 lg:py-4">
            <button type="button" onClick={() => setScreenKey((k) => k + 1)} className={toolButton}>
              <House className="size-5 lg:size-4" aria-hidden="true" />
              <span>{d.toolbar.home}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShot(true)
                setTimeout(() => setShot(false), 1600)
              }}
              className={toolButton}
            >
              <Camera className="size-5 lg:size-4" aria-hidden="true" />
              <span>{shot ? t.dash.common.saved : d.toolbar.shot}</span>
            </button>
            <button type="button" onClick={() => stageRef.current?.requestFullscreen?.()} className={toolButton}>
              <Maximize2 className="size-5 lg:size-4" aria-hidden="true" />
              <span>{d.toolbar.fullscreen}</span>
            </button>
          </div>
        </section>

        <aside className="flex min-h-0 min-w-0 flex-col rounded-2xl border border-border bg-card p-4 md:p-5">
          <Tabs defaultValue="clipboard" className="h-full min-h-0 gap-4">
            <TabsList className="flex h-auto w-full shrink-0 justify-start gap-1 overflow-visible">
              {tabs.map(({ id, icon: Icon }) => (
                <TabsTrigger key={id} value={id} className="h-9 min-w-0 flex-1 px-2 text-[13px] [&>span]:truncate">
                  <Icon aria-hidden="true" />
                  {d.tabs[id]}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="clipboard" className={panelScroll}>
              <ClipboardPanel />
            </TabsContent>
            <TabsContent value="coding" className={panelScroll}>
              <CodingPanel />
            </TabsContent>
            <TabsContent value="research" className={panelScroll}>
              <ResearchPanel />
            </TabsContent>
            <TabsContent value="video" className={panelScroll}>
              <VideoPanel />
            </TabsContent>
            <TabsContent value="bridge" className={panelScroll}>
              <BridgePanel />
            </TabsContent>
          </Tabs>
        </aside>
      </div>
    </main>
  )
}
