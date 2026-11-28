'use client'

import Link from 'next/link'
import { Info, LoaderCircle } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import type { AppId } from '@/lib/data'
import type { HostStatus } from '@/lib/store'
import { useHydrated, useT } from '@/lib/store'
import { cn } from '@/lib/utils'

export const btnPrimary = cn(
  buttonVariants(),
  'h-11 gap-2 rounded-full px-6 text-[15px] shadow-[0_8px_24px_-8px_rgb(36_83_224/0.6)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-8px_rgb(36_83_224/0.7)]',
)
export const btnOutline = cn(
  buttonVariants({ variant: 'outline' }),
  'h-11 gap-2 rounded-full bg-card px-6 text-[15px] transition-all hover:-translate-y-0.5',
)
export const btnGhost = cn(buttonVariants({ variant: 'ghost' }), 'h-10 gap-2 px-3 text-sm')

export const inputClass =
  'h-11 w-full rounded-lg border border-input bg-card px-3.5 text-[15px] text-foreground outline-none transition placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20'

export function PageShell({
  children,
  width = 'md',
}: {
  children: React.ReactNode
  width?: 'sm' | 'md' | 'lg'
}) {
  const hydrated = useHydrated()
  const { t } = useT()
  const max = width === 'sm' ? 'max-w-md' : width === 'md' ? 'max-w-3xl' : 'max-w-5xl'
  return (
    <main className={cn('mx-auto w-full flex-1 px-4 py-10 md:px-6 md:py-14', max)}>
      {hydrated ? (
        children
      ) : (
        <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          {t.common.loading}
        </div>
      )}
    </main>
  )
}

export function PageHeading({ eyebrow, title, desc }: { eyebrow?: string; title: string; desc?: string }) {
  return (
    <div className="mb-8 flex flex-col gap-2">
      {eyebrow && <p className="text-sm font-medium text-primary">{eyebrow}</p>}
      <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground md:text-4xl">{title}</h1>
      {desc && <p className="text-pretty leading-relaxed text-muted-foreground">{desc}</p>}
    </div>
  )
}

export function DemoNotice() {
  const { t } = useT()
  return (
    <p className="mb-6 flex items-center gap-2 rounded-lg border border-primary/20 bg-accent px-3.5 py-2.5 text-sm text-accent-foreground">
      <Info className="size-4 shrink-0" aria-hidden="true" />
      {t.demoNotice}
    </p>
  )
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('rounded-2xl border border-border bg-card p-5 md:p-6', className)}>{children}</div>
}

export function Field({
  id,
  label,
  children,
}: {
  id: string
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
    </div>
  )
}

export function AppIcon({ app, className }: { app: AppId; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-base font-semibold text-white',
        app === 'claude' ? 'bg-[#c96442]' : 'bg-primary',
        className,
      )}
    >
      {app === 'claude' ? 'C' : 'G'}
    </span>
  )
}

const statusStyles: Record<HostStatus, string> = {
  none: 'bg-muted text-muted-foreground',
  connected: 'bg-success/10 text-success',
  offline: 'bg-warning/10 text-warning',
  disconnected: 'bg-muted text-muted-foreground',
}

const dotStyles: Record<HostStatus, string> = {
  none: 'bg-muted-foreground/50',
  connected: 'bg-success',
  offline: 'bg-warning',
  disconnected: 'bg-muted-foreground/50',
}

export function HostStatusBadge({ status }: { status: HostStatus }) {
  const { t } = useT()
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        statusStyles[status],
      )}
    >
      <span className={cn('size-1.5 rounded-full', dotStyles[status])} aria-hidden="true" />
      {t.host.status[status]}
    </span>
  )
}

export function EmptyState({
  title,
  desc,
  href,
  cta,
}: {
  title: string
  desc: string
  href: string
  cta: string
}) {
  return (
    <Card className="flex flex-col items-start gap-3 py-10">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{desc}</p>
      <Link href={href} className={cn(btnPrimary, 'mt-2')}>
        {cta}
      </Link>
    </Card>
  )
}
