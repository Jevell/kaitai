'use client'

import { useRouter } from 'next/navigation'
import { ArrowRight, MapPin } from 'lucide-react'
import { REGIONS, type RegionId } from '@/lib/data'
import { actions, useT } from '@/lib/store'
import { SectionHeading } from './section-heading'

export function Pricing() {
  const { t, lang } = useT()
  const router = useRouter()

  function choose(id: RegionId) {
    actions.setRegion(id)
    router.push(`/choose?region=${id}`)
  }

  return (
    <section id="pricing" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 md:px-6">
      <SectionHeading eyebrow={t.pricing.eyebrow} title={t.pricing.title} desc={t.pricing.deviceNote} />

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{t.pricing.title}</caption>
          <thead className="hidden bg-muted/70 text-xs font-medium text-muted-foreground md:table-header-group">
            <tr>
              <th scope="col" className="px-6 py-3.5">
                {t.pricing.deviceLocation}
              </th>
              <th scope="col" className="px-6 py-3.5">
                {t.pricing.workstationPrice}
              </th>
              <th scope="col" className="px-6 py-3.5">
                {t.pricing.appPrice}
              </th>
              <th scope="col" className="px-6 py-3.5">
                <span className="sr-only">{t.pricing.choose}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {REGIONS.map((r) => (
              <tr key={r.id} className="grid grid-cols-2 gap-x-4 gap-y-3 p-5 md:table-row md:p-0">
                <th scope="row" className="col-span-2 font-normal md:px-6 md:py-4">
                  <span className="flex items-center gap-3">
                    <MapPin className="size-4 text-primary" aria-hidden="true" />
                    <span className="text-base font-medium text-foreground">{r.name[lang]}</span>
                    <span className="font-mono text-xs text-muted-foreground">{r.code}</span>
                  </span>
                </th>
                <td className="md:px-6 md:py-4">
                  <span className="block text-xs text-muted-foreground md:hidden">{t.pricing.workstationPrice}</span>
                  <PriceBlank label={t.pricing.blank} />
                </td>
                <td className="md:px-6 md:py-4">
                  <span className="block text-xs text-muted-foreground md:hidden">{t.pricing.appPrice}</span>
                  <PriceBlank label={t.pricing.blank} />
                </td>
                <td className="col-span-2 md:px-6 md:py-4 md:text-right">
                  <button
                    type="button"
                    onClick={() => choose(r.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-primary hover:underline underline-offset-4"
                  >
                    {t.pricing.choose}
                    <span className="sr-only">: {r.name[lang]}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{t.pricing.appNote}</p>
    </section>
  )
}

function PriceBlank({ label }: { label: string }) {
  return (
    <span className="mt-1 inline-flex h-7 min-w-24 items-center rounded-md border border-dashed border-input px-2.5 text-xs text-muted-foreground md:mt-0">
      {label}
    </span>
  )
}
