import { Suspense } from 'react'
import { ChooseWorkstation } from '@/components/flow/choose-workstation'

export default function ChoosePage() {
  return (
    <Suspense>
      <ChooseWorkstation />
    </Suspense>
  )
}
