import { Suspense } from 'react'
import { ChoosePlan } from '@/components/flow/choose-plan'

export default function ChoosePage() {
  return (
    <Suspense>
      <ChoosePlan />
    </Suspense>
  )
}
