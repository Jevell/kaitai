import { Hero } from '@/components/home/hero'
import { UseCases } from '@/components/home/use-cases'
import { Steps } from '@/components/home/steps'
import { Orbit } from '@/components/home/orbit'
import { Regions } from '@/components/home/regions'
import { Pricing } from '@/components/home/pricing'
import { Faq } from '@/components/home/faq'
import { ClosingCta } from '@/components/home/closing-cta'
import { SectionRail } from '@/components/site/section-rail'

export default function HomePage() {
  return (
    <main>
      <SectionRail />
      <Hero />
      <UseCases />
      <Steps />
      <Orbit />
      <Regions />
      <Pricing />
      <Faq />
      <ClosingCta />
    </main>
  )
}
