'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Camera,
  Check,
  Clapperboard,
  ClipboardPaste,
  Code2,
  FlaskConical,
  House,
  LoaderCircle,
  Lock,
  LockKeyhole,
  Maximize2,
  Minimize2,
  MonitorCog,
  ShieldAlert,
  Wrench,
  X,
} from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useNow } from '@/components/console/shell'
import { ConnectionBadge, PhoneScreen } from '@/components/flow/remote-screen'
import { BridgePanel } from '@/components/flow/remote-tools/bridge-panel'
import { ClipboardPanel } from '@/components/flow/remote-tools/clipboard-panel'
import { CodingPanel } from '@/components/flow/remote-tools/coding-panel'
import { ResearchPanel } from '@/components/flow/remote-tools/research-panel'
import { VideoPanel } from '@/components/flow/remote-tools/video-panel'
import { inputClass } from '@/components/site/ui'
import { isRegionId, regionName } from '@/lib/data'
import { LOCK_SECONDS, MAX_ATTEMPTS, keyDigest } from '@/lib/mobile'
import { isRestarting, useHydrated, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'

const SESSION_KEY = 'kaitai-mobile-session'

const tabs = [
  { id: 'clipboard', icon: ClipboardPaste },
  { id: 'coding', icon: Code2 },
  { id: 'research', icon: FlaskConical },
  { id: 'video', icon: Clapperboard },
  { id: 'bridge', icon: MonitorCog },
] as const

const safeTop = 'pt-[max(0.75rem,env(safe-area-inset-top))]'
const safeBottom = 'pb-[max(0.75rem,env(safe-area-inset-bottom))]'

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="flex min-h-dvh flex-1 flex-col bg-foreground text-white">{children}</main>
}

function Invalid() {
  const { t } = useT()
  return (
    <Shell>
      <div className={cn('flex flex-1 flex-col items-center justify-center px-8 text-center', safeTop, safeBottom)}>
        <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-white/10">
          <ShieldAlert className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-xl font-semibold">{t.dash.m.invalidTitle}</h1>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/70">{t.dash.m.invalidDesc}</p>
      </div>
    </Shell>
  )
}

function Unlock({
  name,
  region,
  token,
  digest,
  onUnlock,
}: {
  name: string
  region: string
  token: string
  digest: string
  onUnlock: () => void
}) {
  const { t } = useT()
  const m = t.dash.m
  const [value, setValue] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState(0)
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState(false)
  const now = useNow()
  const left = Math.max(0, Math.ceil((lockedUntil - now) / 1000))
  const locked = left > 0

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (locked || busy || !value) return
    setBusy(true)
    const ok = (await keyDigest(token, value.trim())) === digest
    setBusy(false)
    if (ok) {
      onUnlock()
      return
    }
    const next = attempts + 1
    setValue('')
    if (next >= MAX_ATTEMPTS) {
      setAttempts(0)
      setWrong(false)
      setLockedUntil(Date.now() + LOCK_SECONDS * 1000)
      return
    }
    setAttempts(next)
    setWrong(true)
  }

  return (
    <Shell>
      <div className={cn('flex flex-1 flex-col justify-center px-6', safeTop, safeBottom)}>
        <div className="mx-auto w-full max-w-sm">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <LockKeyhole className="size-7" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-2xl font-semibold">{m.lockTitle}</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-white/70">{m.lockDesc(name)}</p>
          <p className="mt-1 text-xs text-white/50">{region}</p>

          <form onSubmit={submit} className="mt-7 space-y-3">
            <label htmlFor="m-key" className="sr-only">
              {m.keyPlaceholder}
            </label>
            <input
              id="m-key"
              type="password"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              enterKeyHint="go"
              autoFocus
              value={value}
              disabled={locked}
              placeholder={m.keyPlaceholder}
              aria-invalid={wrong}
              aria-describedby="m-key-msg"
              onChange={(e) => {
                setValue(e.target.value)
                setWrong(false)
              }}
              className={cn(
                inputClass,
                'h-14 rounded-xl border-white/15 bg-white/10 px-4 text-base text-white placeholder:text-white/40',
                wrong && 'border-destructive',
              )}
            />
            <p
              id="m-key-msg"
              role="alert"
              className={cn('min-h-5 text-sm', locked || wrong ? 'text-[#ff8a8a]' : 'text-transparent')}
            >
              {locked ? m.locked(left) : wrong ? m.wrong(MAX_ATTEMPTS - attempts) : '.'}
            </p>
            <button
              type="submit"
              disabled={locked || busy || !value}
              className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary text-base font-semibold text-primary-foreground transition active:scale-[0.98] disabled:opacity-50"
            >
              {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
              {busy ? m.verifying : m.unlock}
            </button>
          </form>
        </div>
      </div>
    </Shell>
  )
}

const barButton =
  'flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-medium text-white/85 outline-none transition active:scale-95 active:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/60'

function Remote({ name, region, regionId, onLock }: { name: string; region: string; regionId: Parameters<typeof ConnectionBadge>[0]['region']; onLock: () => void }) {
  const { t } = useT()
  const d = t.dash.remote
  const m = t.dash.m
  const s = useStore()
  const now = useNow()
  const restarting = isRestarting(s, now)
  const rootRef = useRef<HTMLDivElement>(null)
  const [screenKey, setScreenKey] = useState(0)
  const [shot, setShot] = useState(false)
  const [immersive, setImmersive] = useState(false)
  const [sheet, setSheet] = useState(false)

  const toggleImmersive = useCallback(() => {
    setImmersive((on) => {
      const next = !on
      if (next) rootRef.current?.requestFullscreen?.().catch(() => {})
      else if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      return next
    })
  }, [])

  useEffect(() => {
    function sync() {
      if (!document.fullscreenElement) setImmersive(false)
    }
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  useEffect(() => {
    if (!sheet) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setSheet(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sheet])

  return (
    <div ref={rootRef} className="flex h-dvh flex-col overflow-hidden bg-foreground text-white">
      {!immersive && (
        <header className={cn('flex shrink-0 items-center justify-between gap-3 px-4 pb-2', safeTop)}>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold leading-tight">{name}</h1>
            <p className="text-xs text-white/60">{region}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ConnectionBadge
              region={regionId}
              restarting={restarting}
              label={restarting ? d.restarting : d.connected}
            />
            <button
              type="button"
              onClick={onLock}
              aria-label={m.lock}
              className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 outline-none transition active:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <Lock className="size-4" aria-hidden="true" />
            </button>
          </div>
        </header>
      )}

      <section
        aria-label={m.screen}
        className={cn('relative flex min-h-0 flex-1 items-center justify-center px-3', immersive && safeTop)}
      >
        <PhoneScreen key={screenKey} restarting={restarting} variant="bare" />
        {immersive && (
          <button
            type="button"
            onClick={toggleImmersive}
            className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] inline-flex h-9 items-center gap-1.5 rounded-full bg-black/50 px-3 text-xs font-medium backdrop-blur"
          >
            <Minimize2 className="size-3.5" aria-hidden="true" />
            {m.exitImmersive}
          </button>
        )}
      </section>

      <nav
        aria-label={d.title}
        className={cn('flex shrink-0 items-center gap-1 px-3 pt-2', safeBottom, immersive && 'pb-[max(0.5rem,env(safe-area-inset-bottom))]')}
      >
        <button type="button" onClick={() => setScreenKey((k) => k + 1)} className={barButton}>
          <House className="size-5" aria-hidden="true" />
          {d.toolbar.home}
        </button>
        <button
          type="button"
          onClick={() => {
            setShot(true)
            setTimeout(() => setShot(false), 1600)
          }}
          className={barButton}
        >
          {shot ? <Check className="size-5 text-[#6ee7a0]" aria-hidden="true" /> : <Camera className="size-5" aria-hidden="true" />}
          <span aria-live="polite">{shot ? t.dash.common.saved : d.toolbar.shot}</span>
        </button>
        <button type="button" onClick={toggleImmersive} aria-pressed={immersive} className={barButton}>
          {immersive ? <Minimize2 className="size-5" aria-hidden="true" /> : <Maximize2 className="size-5" aria-hidden="true" />}
          {d.toolbar.fullscreen}
        </button>
        <button
          type="button"
          onClick={() => setSheet(true)}
          aria-haspopup="dialog"
          className={cn(barButton, 'bg-primary text-primary-foreground active:bg-primary/80')}
        >
          <Wrench className="size-5" aria-hidden="true" />
          {m.tools}
        </button>
      </nav>

      {sheet && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label={t.dash.common.close}
            onClick={() => setSheet(false)}
            className="absolute inset-0 bg-black/60"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={m.toolsTitle}
            className="relative flex max-h-[88dvh] min-h-[60dvh] flex-col rounded-t-3xl bg-card text-foreground shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between px-5 pb-1 pt-4">
              <div>
                <h2 className="text-base font-semibold">{m.toolsTitle}</h2>
                <p className="text-xs text-muted-foreground">{m.toolsDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => setSheet(false)}
                aria-label={t.dash.common.close}
                className="inline-flex size-10 items-center justify-center rounded-full bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <Tabs defaultValue="clipboard" className="min-h-0 flex-1 gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
              <div className="-mx-4 shrink-0 overflow-x-auto px-4 [scrollbar-width:none]">
                <TabsList className="flex h-auto w-max min-w-full justify-start gap-1">
                  {tabs.map(({ id, icon: Icon }) => (
                    <TabsTrigger key={id} value={id} className="h-11 shrink-0 px-3.5 text-sm">
                      <Icon aria-hidden="true" />
                      {d.tabs[id]}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <TabsContent value="clipboard">
                  <ClipboardPanel />
                </TabsContent>
                <TabsContent value="coding">
                  <CodingPanel />
                </TabsContent>
                <TabsContent value="research">
                  <ResearchPanel />
                </TabsContent>
                <TabsContent value="video">
                  <VideoPanel />
                </TabsContent>
                <TabsContent value="bridge">
                  <BridgePanel />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      )}
    </div>
  )
}

export function MobileRemote() {
  const { t, lang } = useT()
  const params = useSearchParams()
  const s = useStore()
  const hydrated = useHydrated()
  const [unlocked, setUnlocked] = useState<string | null>(null)

  const token = params.get('t') ?? ''
  const digest = params.get('v') ?? ''
  const regionParam = params.get('r')
  const sessionId = `${token}:${digest}`

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === sessionId) setUnlocked(sessionId)
  }, [sessionId])

  if (!hydrated) {
    return (
      <Shell>
        <div className="flex flex-1 items-center justify-center" role="status">
          <LoaderCircle className="size-6 animate-spin" aria-hidden="true" />
          <span className="sr-only">{t.common.loading}</span>
        </div>
      </Shell>
    )
  }

  const access = token ? Object.values(s.mobile).find((a) => a.token === token) : undefined
  const known = !!access
  const revoked = !!access && (!access.enabled || access.digest !== digest)
  if (!token || !digest || !isRegionId(regionParam) || revoked) return <Invalid />

  const region = regionName(regionParam, lang)
  const name = (known && s.deviceName) || t.dash.device.defaultName(region)

  if (unlocked !== sessionId) {
    return (
      <Unlock
        name={name}
        region={region}
        token={token}
        digest={digest}
        onUnlock={() => {
          sessionStorage.setItem(SESSION_KEY, sessionId)
          setUnlocked(sessionId)
        }}
      />
    )
  }

  return (
    <Remote
      name={name}
      region={region}
      regionId={regionParam}
      onLock={() => {
        sessionStorage.removeItem(SESSION_KEY)
        setUnlocked(null)
      }}
    />
  )
}
