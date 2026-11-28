'use client'

import Link from 'next/link'
import { ReceiptText } from 'lucide-react'
import { EmptyPanel, emptyActionClass } from '@/components/console/empty-panel'
import { ConsoleHeading, useDateFormat, usd } from '@/components/console/shell'
import { CLAUDE_PLANS, regionName } from '@/lib/data'
import { orderRecords, useStore, useT } from '@/lib/store'

export function OrdersView() {
  const { t, lang } = useT()
  const d = t.dash.orders
  const s = useStore()
  const fmt = useDateFormat()
  const orders = orderRecords(s)

  if (orders.length === 0) {
    return (
      <>
        <ConsoleHeading title={d.title} desc={d.desc} />
        <EmptyPanel
          icon={ReceiptText}
          title={d.empty}
          desc={d.emptyDesc}
          action={
            <Link href="/choose" className={emptyActionClass}>
              {d.buy}
            </Link>
          }
        />
      </>
    )
  }

  return (
    <>
      <ConsoleHeading title={d.title} desc={d.desc} />
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground">
              <th scope="col" className="px-5 py-3.5 font-medium">{d.item}</th>
              <th scope="col" className="px-5 py-3.5 font-medium">{d.id}</th>
              <th scope="col" className="px-5 py-3.5 font-medium">{d.date}</th>
              <th scope="col" className="px-5 py-3.5 font-medium">{d.method}</th>
              <th scope="col" className="px-5 py-3.5 text-right font-medium">{d.amount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.map((o) => {
              const plan = CLAUDE_PLANS.find((p) => p.id === o.plan)
              const term = o.term ? t.dash.common[o.term] : ''
              return (
                <tr key={o.id}>
                  <td className="px-5 py-4">
                    <p className="font-medium">{d.kinds[o.kind]}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {d.detail(regionName(o.region, lang), term, plan ? `Claude ${plan.name}` : '')}
                    </p>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-muted-foreground">{o.id}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">{fmt.dateTime(o.createdAt)}</td>
                  <td className="px-5 py-4">{t.checkout.methods[o.method].name}</td>
                  <td className="px-5 py-4 text-right">
                    <p className="font-semibold">{usd(o.total)}</p>
                    <p className="mt-0.5 text-xs text-success">{t.dash.common.paid}</p>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
