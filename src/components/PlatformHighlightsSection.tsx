import { ComponentCreationCard } from './ComponentCreationCard'
import { DesignSystemBuildCard } from './DesignSystemBuildCard'
import { IconCraftCard } from './IconCraftCard'
import './PlatformHighlightsSection.css'

function LeftFeatureCards() {
  return <div className="platform-highlights__left platform-highlights__left--component">
    <ComponentCreationCard />
    <IconCraftCard />
  </div>
}

export function PlatformHighlightsSection() {
  return <section className="platform-highlights" aria-labelledby="platform-highlights-section-title">
    <h2 className="platform-highlights__section-heading" id="platform-highlights-section-title">Design systems that move from idea to interface.</h2>
    <div className="platform-highlights__layout">
      <LeftFeatureCards />
      <DesignSystemBuildCard />
    </div>
  </section>
}
