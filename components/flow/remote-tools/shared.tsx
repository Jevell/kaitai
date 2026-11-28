'use client'

import { useState, type ReactNode } from 'react'
import { Box, Check, Copy, FileText, GitBranch, HardDrive, type LucideIcon } from 'lucide-react'
import { useT } from '@/lib/store'
import { cn } from '@/lib/utils'

const flatButton =
  'inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3.5 text-sm font-medium transition outline-none focus-visible:ring-3 focus-visible:ring-primary/30 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4'

export const flatPrimary = cn(flatButton, 'bg-primary text-primary-foreground hover:bg-primary/90')
export const flatOutline = cn(flatButton, 'border border-border bg-card text-foreground hover:bg-muted')
export const flatInput = 'h-10 text-sm'

export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null)
  function copy(key: string, text: string) {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopied(key)
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 1600)
  }
  return { copied, copy }
}

export function PanelHeader({ icon: Icon, title, desc }: { icon: LucideIcon; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h3 className="text-base font-semibold leading-tight">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{desc}</p>
      </div>
    </div>
  )
}

export function Section({
  title,
  desc,
  action,
  children,
  className,
}: {
  title: string
  desc?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('rounded-xl border border-border p-4', className)}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold">{title}</h4>
          {desc && <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{desc}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function FlowSteps({ steps }: { steps: { title: string; desc: string }[] }) {
  const { t } = useT()
  return (
    <section aria-label={t.dash.remote.common.flow}>
      <h4 className="mb-2.5 text-sm font-semibold">{t.dash.remote.common.flow}</h4>
      <ol className="grid gap-2.5 sm:grid-cols-2">
        {steps.map((step, i) => (
          <li key={step.title} className="flex gap-3 rounded-xl bg-muted/60 p-3.5">
            <span
              className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium leading-snug">{step.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{step.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export type BrandKind = 'github' | 'gdocs' | 'gdrive' | 'dropbox'

const BRANDS: Record<BrandKind, { icon: LucideIcon; className: string }> = {
  github: { icon: GitBranch, className: 'bg-foreground text-white' },
  gdocs: { icon: FileText, className: 'bg-[#4285f4] text-white' },
  gdrive: { icon: HardDrive, className: 'bg-[#0f9d58] text-white' },
  dropbox: { icon: Box, className: 'bg-[#0061ff] text-white' },
}

export function BrandMark({ kind }: { kind: BrandKind }) {
  const { icon: Icon, className } = BRANDS[kind]
  return (
    <span className={cn('inline-flex size-10 shrink-0 items-center justify-center rounded-lg', className)} aria-hidden="true">
      <Icon className="size-5" />
    </span>
  )
}

export function ConnectRow({
  kind,
  name,
  desc,
  account,
  connectLabel,
  onConnect,
  onDisconnect,
}: {
  kind: BrandKind
  name: string
  desc: string
  account: string | null
  connectLabel: string
  onConnect: () => void
  onDisconnect: () => void
}) {
  const { t } = useT()
  const c = t.dash.remote.common
  return (
    <div className="flex items-center gap-3">
      <BrandMark kind={kind} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{name}</p>
        {account ? (
          <p className="flex items-center gap-1.5 truncate text-[13px] text-success">
            <span className="size-1.5 shrink-0 rounded-full bg-success" aria-hidden="true" />
            <span className="truncate">
              {c.connected} · {account}
            </span>
          </p>
        ) : (
          <p className="text-[13px] leading-snug text-muted-foreground">{desc}</p>
        )}
      </div>
      {account ? (
        <button type="button" onClick={onDisconnect} className={flatOutline}>
          {c.disconnect}
        </button>
      ) : (
        <button type="button" onClick={onConnect} className={flatPrimary}>
          {connectLabel}
        </button>
      )}
    </div>
  )
}

export function PromptBox({ text, id }: { text: string; id: string }) {
  const { t } = useT()
  const c = t.dash.remote.common
  const { copied, copy } = useCopy()
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h4 className="text-sm font-semibold">{c.prompt}</h4>
        <button type="button" onClick={() => copy(id, text)} className={cn(flatOutline, 'h-8 px-3')}>
          {copied === id ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied === id ? c.copied : c.copy}
        </button>
      </div>
      <p className="rounded-xl bg-muted/60 p-3.5 text-sm leading-relaxed">{text}</p>
    </section>
  )
}

export function Tip({ children }: { children: ReactNode }) {
  const { t } = useT()
  return (
    <p className="rounded-xl bg-primary/5 px-3.5 py-3 text-[13px] leading-relaxed text-foreground/80">
      <span className="mr-1.5 font-semibold text-primary">{t.dash.remote.common.tipLabel}</span>
      {children}
    </p>
  )
}

export function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl bg-foreground px-3.5 py-3 font-mono text-[13px] leading-relaxed text-white/90">
      <code>{children}</code>
    </pre>
  )
}
