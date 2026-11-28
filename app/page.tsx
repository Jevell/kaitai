import { Hero } from '@/components/home/hero'
import { Workflows } from '@/components/home/workflows'
import { Steps } from '@/components/home/steps'
import { Regions } from '@/components/home/regions'
import { Pricing } from '@/components/home/pricing'
import { ClosingCta } from '@/components/home/closing-cta'

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Workflows />
      <Steps />
      <Regions />
      <Pricing />
      <ClosingCta />
    </main>
  )
}
