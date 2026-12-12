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
    <div className="platform-highlights__intro">
      <p className="platform-highlights__eyebrow">Design engineering platform</p>
      <h2 className="platform-highlights__section-heading" id="platform-highlights-section-title">Everything you need to build better design systems</h2>
      <p className="platform-highlights__lede">
        Designers Room gives designers and frontend developers one place to build and manage design
        systems, create reusable UI components, and keep visual decisions connected to implementation.
      </p>
    </div>
    <div className="platform-highlights__layout">
      <LeftFeatureCards />
      <DesignSystemBuildCard />
    </div>
  </section>
}
