'use client'

import { useState } from 'react'
import { BookOpen, ChevronDown, Compass, MonitorSmartphone, Receipt, Search, Sparkles } from 'lucide-react'
import { Card, btnOutline, inputClass } from '@/components/site/ui'
import { ConsoleHeading } from '@/components/console/shell'
import { TicketDialog } from '@/components/console/ticket-dialog'
import { useT } from '@/lib/store'

const ICONS: Record<string, typeof Compass> = {
  start: Compass,
  ai: Sparkles,
  device: MonitorSmartphone,
  billing: Receipt,
}

export function HelpView() {
  const { t } = useT()
  const d = t.dash.help
  const [query, setQuery] = useState('')
  const [ticketOpen, setTicketOpen] = useState(false)

  const q = query.trim().toLowerCase()
  const categories = d.categories
    .map((c) => ({ ...c, docs: q ? c.docs.filter((doc) => doc.toLowerCase().includes(q)) : c.docs }))
    .filter((c) => c.docs.length > 0)

  return (
    <>
      <ConsoleHeading title={d.title} desc={d.desc} />

      <div className="relative mb-6">
        <label htmlFor="help-search" className="sr-only">
          {d.search}
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id="help-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={d.search}
          className={`${inputClass} pl-10`}
        />
      </div>

      {categories.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-input p-8 text-center text-sm text-muted-foreground">
          {d.noResult}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {categories.map((c) => {
            const Icon = ICONS[c.id] ?? BookOpen
            return (
              <Card key={c.id} className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-semibold">{c.title}</h2>
                    <p className="text-xs text-muted-foreground">{c.desc}</p>
                  </div>
                </div>
                <ul className="flex flex-col divide-y divide-border">
                  {c.docs.map((doc) => (
                    <li key={doc} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <span className="flex min-w-0 items-center gap-2 text-foreground/80">
                        <BookOpen className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span className="truncate">{doc}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                        {d.soon}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            )
          })}
        </div>
      )}

      <h2 className="mt-10 mb-4 text-lg font-semibold">{d.faqTitle}</h2>
      <div className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card">
        {t.help.faqs.map((f) => (
          <details key={f.q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {f.q}
              <ChevronDown
                className="size-4 shrink-0 text-muted-foreground transition group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="pt-3 leading-relaxed text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>

      <Card className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold">{d.contactTitle}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{d.contactDesc}</p>
        </div>
        <button type="button" onClick={() => setTicketOpen(true)} className={btnOutline}>
          {d.toTickets}
        </button>
      </Card>

      <TicketDialog open={ticketOpen} onOpenChange={setTicketOpen} />
    </>
  )
}
