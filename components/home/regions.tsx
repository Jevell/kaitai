'use client'

import { Link2, Network, Smartphone, RefreshCw } from 'lucide-react'
import { REGIONS } from '@/lib/data'
import { useT } from '@/lib/store'
import { SectionHeading } from './section-heading'

const featureIcons = [Network, Link2, RefreshCw]

export function Regions() {
  const { t, lang } = useT()
  return (
    <section id="regions" className="scroll-mt-20 bg-foreground text-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 md:px-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <SectionHeading tone="dark" eyebrow={t.regions.eyebrow} title={t.regions.title} desc={t.regions.desc} />
          <p className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 px-3.5 py-1.5 text-sm text-white/85">
            <Smartphone className="size-4" aria-hidden="true" />
            {t.regions.spec}
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {REGIONS.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-3 rounded-xl border border-white/15 bg-white/5 p-4"
              >
                <span className="font-mono text-xs text-white/55">{r.code}</span>
                <span className="font-medium">{r.name[lang]}</span>
              </li>
            ))}
          </ul>
          <ul className="flex flex-col gap-4">
            {t.regions.features.map((f, i) => {
              const Icon = featureIcons[i]
              return (
                <li key={f.title} className="flex gap-3">
                  <Icon className="mt-0.5 size-5 shrink-0 text-[#8fa9ff]" aria-hidden="true" />
                  <div>
                    <p className="font-medium">{f.title}</p>
                    <p className="text-sm text-white/65">{f.body}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
