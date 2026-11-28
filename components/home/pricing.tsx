'use client'

import { useRouter } from 'next/navigation'
import { useT } from '@/lib/store'
import { OrderConfigurator } from '@/components/flow/order-configurator'
import { Reveal, SectionTitle } from './motion'

export function Pricing() {
  const { t } = useT()
  const p = t.home.pricing
  const router = useRouter()

  return (
    <section id="pricing" className="relative scroll-mt-24 border-y border-border bg-card py-24 md:py-32">
      <div className="mx-auto max-w-5xl px-4 md:px-6">
        <SectionTitle eyebrow={t.pricing.eyebrow} titleA={p.titleA} titleB={p.titleB} desc={t.pricing.deviceNote} />

        <Reveal className="mt-12">
          <OrderConfigurator onContinue={() => router.push('/checkout')} />
        </Reveal>
      </div>
    </section>
  )
}
