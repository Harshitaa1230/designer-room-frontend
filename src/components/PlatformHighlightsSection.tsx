import { useState } from 'react'
import { DesignSystemBuildCard } from './DesignSystemBuildCard'
import './PlatformHighlightsSection.css'

function Spark() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.8 14.4 9.6 21.2 12l-6.8 2.4L12 21.2l-2.4-6.8L2.8 12l6.8-2.4L12 2.8Z"/><path d="m19 2 .7 2.3L22 5l-2.3.7L19 8l-.7-2.3L16 5l2.3-.7L19 2Z"/></svg>
}

function LeftFeatureCards() {
  const [orangeApplied, setOrangeApplied] = useState(false)

  return <div className="platform-highlights__left">
    <article className={`platform-highlight-card${orangeApplied ? ' platform-highlight-card--orange' : ''}`}>
      <div className="platform-highlight-card__copy">
        <h3>Color that holds together.</h3>
        <p>Build a palette once, then carry its roles and relationships through every screen.</p>
      </div>
      <div className="platform-highlight-card__preview platform-highlight-card__preview--colors" aria-label="Color token preview">
        <div className="platform-token-row">
          <span className="platform-token-row__swatch" />
          <span className="platform-token-row__name">Brand / Primary</span>
          <span className="platform-token-row__value">#FF5A00</span>
          <button
            className={`platform-toggle${orangeApplied ? ' is-on' : ''}`}
            type="button"
            role="switch"
            aria-checked={orangeApplied}
            aria-label="Apply primary orange to this card"
            onClick={() => setOrangeApplied((applied) => !applied)}
          >
            <i />
          </button>
        </div>
        <div className="platform-highlight-card__caption"><span>Semantic color</span><span>5 roles</span></div>
      </div>
    </article>

    <article className="platform-highlight-card">
      <div className="platform-highlight-card__copy">
        <h3>Made for real interfaces.</h3>
        <p>Keep color, type and spacing decisions connected as your product grows.</p>
      </div>
      <div className="platform-highlight-card__preview platform-highlight-card__preview--systems" aria-label="Design system tool preview">
        <div className="platform-system-orbit">
          <span className="platform-system-orbit__center"><Spark /></span>
          <span className="platform-system-orbit__node">Aa</span>
          <span className="platform-system-orbit__node platform-system-orbit__node--orange">↔</span>
          <span className="platform-system-orbit__node">▦</span>
          <span className="platform-system-orbit__node">◌</span>
        </div>
      </div>
    </article>
  </div>
}

export function PlatformHighlightsSection() {
  return <section className="platform-highlights" aria-labelledby="platform-highlights-title">
    <div className="platform-highlights__layout">
      <LeftFeatureCards />
      <DesignSystemBuildCard />
    </div>
  </section>
}
