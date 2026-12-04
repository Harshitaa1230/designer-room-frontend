import { GradientBackground } from '@/components/GradientBackground'
import { Hero } from '@/components/Hero'
import { Seo } from '@/components/Seo'
import { organizationJsonLd, websiteJsonLd } from '@/components/seo-data'

export function HomePage() {
  return (
    <div className="relative w-full">
      <Seo
        title="Designers Room — Where Design Meets Engineering"
        ogImage="/og/homepage.webp"
        jsonLd={{ '@context': 'https://schema.org', '@graph': [organizationJsonLd, websiteJsonLd] }}
      />

      {/* Hero with gradient background */}
      <div className="relative isolate overflow-hidden">
        <GradientBackground />
        <Hero />
      </div>
    </div>
  )
}
