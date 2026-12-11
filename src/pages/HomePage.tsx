import { Hero } from '@/components/Hero'
import { ToolsShowcaseSection } from '@/components/ToolsShowcaseSection'
import { WorkflowSection } from '@/components/WorkflowSection'
import { PlatformHighlightsSection } from '@/components/PlatformHighlightsSection'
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

      {/* Hero */}
      <div className="bg-white">
        <Hero />
      </div>
      <PlatformHighlightsSection />
      <WorkflowSection />
      <ToolsShowcaseSection />
    </div>
  )
}
