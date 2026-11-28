'use client'

import { useState } from 'react'
import { Plus, Ticket } from 'lucide-react'
import { EmptyPanel, emptyActionClass } from '@/components/console/empty-panel'
import { Card, btnPrimary } from '@/components/site/ui'
import { ConsoleHeading, useDateFormat } from '@/components/console/shell'
import { TicketDialog } from '@/components/console/ticket-dialog'
import { useStore, useT, type TicketStatus } from '@/lib/store'
import { cn } from '@/lib/utils'

const statusStyle: Record<TicketStatus, string> = {
  open: 'bg-warning/10 text-warning',
  processing: 'bg-primary/10 text-primary',
  resolved: 'bg-success/10 text-success',
}

export function TicketsView() {
  const { t } = useT()
  const d = t.dash.tickets
  const s = useStore()
  const fmt = useDateFormat()
  const [open, setOpen] = useState(false)

  const createButton = (
    <button type="button" onClick={() => setOpen(true)} className={btnPrimary}>
      <Plus aria-hidden="true" />
      {d.create}
    </button>
  )

  return (
    <>
      <ConsoleHeading title={d.title} desc={d.desc} action={s.tickets.length > 0 ? createButton : undefined} />

      {s.tickets.length === 0 ? (
        <EmptyPanel
          icon={Ticket}
          title={d.empty}
          desc={d.emptyDesc}
          action={
            <button type="button" onClick={() => setOpen(true)} className={emptyActionClass}>
              <Plus className="size-4" aria-hidden="true" />
              {d.create}
            </button>
          }
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {s.tickets.map((tk) => (
            <li key={tk.id}>
              <Card className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                      {d.kinds[tk.kind]}
                    </span>
                    <h2 className="truncate font-semibold">{tk.title}</h2>
                  </div>
                  <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', statusStyle[tk.status])}>
                    {d.statuses[tk.status]}
                  </span>
                </div>
                <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{tk.desc}</p>
                <dl className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
                  <div className="flex gap-1.5">
                    <dt>{d.id}</dt>
                    <dd className="font-mono">{tk.id}</dd>
                  </div>
                  {tk.device && (
                    <div className="flex gap-1.5">
                      <dt>{d.device}</dt>
                      <dd>{tk.device}</dd>
                    </div>
                  )}
                  <div className="flex gap-1.5">
                    <dt>{d.createdAt}</dt>
                    <dd>{fmt.dateTime(tk.createdAt)}</dd>
                  </div>
                </dl>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <TicketDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
