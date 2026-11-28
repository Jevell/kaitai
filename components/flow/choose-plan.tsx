'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { REGIONS, isRegionId } from '@/lib/data'
import { actions, useT } from '@/lib/store'
import { DemoNotice, PageHeading, PageShell } from '@/components/site/ui'
import { OrderConfigurator } from './order-configurator'

export function ChoosePlan() {
  const { t } = useT()
  const router = useRouter()
  const regionParam = useSearchParams().get('region')

  useEffect(() => {
    if (isRegionId(regionParam) && REGIONS.find((r) => r.id === regionParam)?.stock) actions.setRegion(regionParam)
  }, [regionParam])

  return (
    <PageShell width="lg">
      <PageHeading eyebrow={t.common.step(1, 2)} title={t.choose.title} desc={t.choose.desc} />
      <DemoNotice />
      <OrderConfigurator onContinue={() => router.push('/checkout')} />
    </PageShell>
  )
}
