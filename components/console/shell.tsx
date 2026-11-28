'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { BookOpen, KeyRound, LoaderCircle, LogOut, MonitorSmartphone, Receipt, Settings, Ticket } from 'lucide-react'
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
import { Card, btnPrimary } from '@/components/site/ui'
import { actions, useHydrated, useStore, useT } from '@/lib/store'
import { cn } from '@/lib/utils'

const DAY_MS = 86_400_000

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export function useDateFormat() {
  const { lang } = useT()
  return useMemo(() => {
    const locale = lang === 'zh' ? 'zh-TW' : 'en-GB'
    const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
    const dateTime = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })
    return { date: (ts: number) => date.format(ts), dateTime: (ts: number) => dateTime.format(ts) }
  }, [lang])
}

export function daysLeft(expiresAt: number, now: number) {
  return Math.ceil((expiresAt - now) / DAY_MS)
}

export const usd = (n: number) => `$${n}`

export function ExpiryText({ expiresAt, now }: { expiresAt: number; now: number }) {
  const { t } = useT()
  const fmt = useDateFormat()
  const left = daysLeft(expiresAt, now)
  const expired = left <= 0
  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-medium text-foreground">{fmt.date(expiresAt)}</span>
      <span className={cn('text-xs', expired ? 'text-destructive' : left <= 7 ? 'text-warning' : 'text-muted-foreground')}>
        {expired ? t.dash.common.expired : t.dash.common.daysLeft(left)}
      </span>
    </div>
  )
}

export function ConsoleHeading({
  title,
  desc,
  action,
}: {
  title: string
  desc?: string
  action?: React.ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground md:text-3xl">{title}</h1>
        {desc && <p className="text-pretty text-muted-foreground">{desc}</p>}
      </div>
      {action}
    </div>
  )
}

const NAV = [
  { href: '/workstations', key: 'workstation', icon: MonitorSmartphone },
  { href: '/workstations/accounts', key: 'accounts', icon: KeyRound },
  { href: '/workstations/orders', key: 'orders', icon: Receipt },
  { href: '/workstations/tickets', key: 'tickets', icon: Ticket },
  { href: '/workstations/help', key: 'help', icon: BookOpen },
  { href: '/workstations/settings', key: 'settings', icon: Settings },
] as const

const itemClass =
  'flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition outline-none focus-visible:ring-3 focus-visible:ring-primary/30'

export function ConsoleShell({ children }: { children: React.ReactNode }) {
  const { t } = useT()
  const s = useStore()
  const hydrated = useHydrated()
  const pathname = usePathname()
  const router = useRouter()
  const [signOutOpen, setSignOutOpen] = useState(false)

  if (!hydrated) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:px-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          {t.common.loading}
        </div>
      </main>
    )
  }

  if (!s.user) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 md:px-6">
        <Card className="flex flex-col items-start gap-3 py-10">
          <h1 className="text-xl font-semibold">{t.dash.gate.title}</h1>
          <p className="text-muted-foreground">{t.dash.gate.desc}</p>
          <Link href="/signin" className={cn(btnPrimary, 'mt-2')}>
            {t.dash.gate.cta}
          </Link>
        </Card>
      </main>
    )
  }

  const initial = (s.user.name || s.user.email).trim().charAt(0).toUpperCase()

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-6 md:py-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <aside className="lg:w-60 lg:shrink-0">
          <div className="flex flex-col gap-4 lg:sticky lg:top-28">
            <div className="hidden items-center gap-3 rounded-2xl border border-border bg-card p-3.5 lg:flex">
              <span
                aria-hidden="true"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
              >
                {initial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{s.user.name || s.user.email}</p>
                <p className="truncate text-xs text-muted-foreground">{s.user.email}</p>
              </div>
            </div>

            <nav aria-label={t.dash.nav.label} className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
              <ul className="flex gap-1 lg:flex-col lg:rounded-2xl lg:border lg:border-border lg:bg-card lg:p-2">
                {NAV.map(({ href, key, icon: Icon }) => {
                  const active = href === '/workstations' ? pathname === href : pathname.startsWith(href)
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          itemClass,
                          active
                            ? 'bg-primary/10 text-primary'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        )}
                      >
                        <Icon className="size-4.5" aria-hidden="true" />
                        {t.dash.nav[key]}
                      </Link>
                    </li>
                  )
                })}
                <li className="lg:mt-1 lg:border-t lg:border-border lg:pt-1">
                  <button
                    type="button"
                    onClick={() => setSignOutOpen(true)}
                    className={cn(itemClass, 'w-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive')}
                  >
                    <LogOut className="size-4.5" aria-hidden="true" />
                    {t.dash.nav.signOut}
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>

      <AlertDialog open={signOutOpen} onOpenChange={setSignOutOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.dash.signOut.title}</AlertDialogTitle>
            <AlertDialogDescription>{t.dash.signOut.desc}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.dash.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                setSignOutOpen(false)
                actions.signOut()
                router.push('/')
              }}
            >
              {t.dash.signOut.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
