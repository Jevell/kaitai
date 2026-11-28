import { Hero } from '@/components/home/hero'
import { Workflows } from '@/components/home/workflows'
import { Steps } from '@/components/home/steps'
import { Orbit } from '@/components/home/orbit'
import { Regions } from '@/components/home/regions'
import { Pricing } from '@/components/home/pricing'
import { Faq } from '@/components/home/faq'
import { ClosingCta } from '@/components/home/closing-cta'

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Workflows />
      <Steps />
      <Orbit />
      <Regions />
      <Pricing />
      <Faq />
      <ClosingCta />
    </main>
  )
}
