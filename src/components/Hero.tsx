import { Link } from 'react-router-dom'
import { CtaSlideLabel } from '@/components/CtaSlideLabel'
import './Hero.css'

const LANDING_CONTENT = {
  brand: { title: 'Design', academy: 'Meets', headline: 'Engineering' },
  headerCta: 'Open Studio',
  statsCta: 'Start building free',
  supportingHeadline: 'One workspace. From design systems to production-ready code.',
  liveBadge: 'BETA',
  profile: { name: "Designer's Room", handle: '@DesignersRoom', followers: '940 Followers' },
  logos: [
    'Color Studio',
    'Gradient Studio',
    'Typography Studio',
    'Layout Studio',
    'Effect Studio',
    'Component Studio',
    'Icon Studio',
  ],
  stats: [
    { value: '350+', label: 'Page Views' },
    { value: '100+', label: 'Sessions' },
  ],
  description:
    'Build, manage and evolve design systems with reusable UI components and code generation tools. Bring your design and development workflows together in one platform.',
  mobileDescription:
    'One workspace. From design systems to production-ready code. Build and evolve design systems with reusable UI components.',
  supportingKeywords: ['Design Systems', 'Reusable Components', 'React', 'Tailwind CSS'],
} as const

function LiveIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M6.2 6.1a5.5 5.5 0 0 0 0 7.8m7.6-7.8a5.5 5.5 0 0 1 0 7.8M3.4 3.5a9.2 9.2 0 0 0 0 13m13.2-13a9.2 9.2 0 0 1 0 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="10" cy="10" r="1.6" fill="currentColor" />
    </svg>
  )
}

function HeroComposition() {
  return (
    <div className="hero-composition" aria-label="Designers Room design composition">
      <div className="hero-decor-layer" aria-hidden="true">
        <svg className="hero-connector" viewBox="0 0 490 258" preserveAspectRatio="none" aria-hidden="true">
          <path d="M452 164h17q14 0 14 14v34q0 14-14 14h-89" />
        </svg>
        <div className="hero-orb hero-sun-orb hero-pop hero-enter--4" aria-hidden="true">
          <img src="/icons/meets.svg" alt="" />
        </div>
        <div className="hero-pill hero-teach-backbone hero-enter hero-enter--5" aria-hidden="true" />
        <span className="hero-teach-dot" aria-hidden="true" />
        <div className="hero-bottom-orb hero-record-orb hero-pop hero-enter--8" aria-hidden="true">
          <img src="/icons/Group.svg" alt="" />
        </div>
        <div className="hero-bottom-orb hero-arrow-orb hero-pop hero-enter--9" aria-hidden="true">
          <img src="/icons/white-arrow.svg" alt="" />
        </div>
        <span className="hero-decor hero-dot-orange hero-dot--1" aria-hidden="true" />
        <span className="hero-decor hero-dot-orange hero-dot--2" aria-hidden="true" />
        <span className="hero-decor hero-dot-orange hero-dot--4" aria-hidden="true" />
        <span className="hero-decor hero-dot-green hero-dot--5" aria-hidden="true" />
        <span className="hero-decor hero-dot-green hero-dot--6" aria-hidden="true" />
        <span className="hero-decor hero-dot-green hero-dot--7" aria-hidden="true" />
        <span className="hero-decor hero-dot-black hero-dot--8" aria-hidden="true" />
      </div>

      <div className="hero-row1">
        <div className="hero-top-extension hero-enter hero-enter--2" aria-hidden="true" />
        <div className="hero-brand-pill hero-enter hero-enter--1">
          <span>{LANDING_CONTENT.brand.title}</span>
        </div>
        <div className="hero-pen-orb hero-pop hero-enter--3" aria-hidden="true">
          <img src="/icons/design.svg" alt="" />
        </div>
      </div>

      <div className="hero-pill hero-academy-pill hero-enter hero-enter--3">
        <span>{LANDING_CONTENT.brand.academy}</span>
      </div>

      <div className="hero-pill hero-profile-pill hero-enter hero-enter--4" aria-label="Designers Room profile">
        <div className="hero-profile-card">
          <img className="hero-avatar-img" src="/icons/designers-room.svg" alt="" aria-hidden="true" />
          <span className="hero-profile-copy">
            <strong>{LANDING_CONTENT.profile.name}</strong>
            <small>{LANDING_CONTENT.profile.handle}</small>
            <small>{LANDING_CONTENT.profile.followers}</small>
          </span>
        </div>
      </div>

      <div className="hero-pill hero-teach-pill hero-enter hero-enter--6">
        <div className="hero-presenter-orb hero-pop hero-enter--5" aria-hidden="true">
          <img src="/icons/engineering.svg" alt="" />
        </div>
        <h1 id="hero-heading" className="hero-heading">
          <span className="hero-heading-main">Design Meets Engineering.</span>
          <span className="hero-heading-visual" aria-hidden="true">{LANDING_CONTENT.brand.headline}</span>
        </h1>
      </div>
    </div>
  )
}

export function Hero() {
  return (
    <section className="hero-landing" aria-labelledby="hero-heading">
      <div className="hero-canvas">
        <div className="hero-coordinate-plane">
          <HeroComposition />

          <div className="hero-lower">
            <div className="hero-logo-strip" id="hero-logos" aria-label="Design studios">
              <div className="hero-marquee">
                <div className="hero-marquee-track">
                  {[...LANDING_CONTENT.logos, ...LANDING_CONTENT.logos].map((logo, index) => (
                    <span className="hero-wordmark" key={`${logo}-${index}`} aria-hidden={index >= LANDING_CONTENT.logos.length ? true : undefined}>
                      {logo}
                    </span>
                  ))}
                </div>
              </div>
              <div className="hero-studio-tabs" aria-label="Design studio chips">
                {LANDING_CONTENT.logos.map((logo, index) => (
                  <span
                    className="hero-wordmark hero-studio-chip"
                    key={logo}
                    data-active={index === 0 ? 'true' : undefined}
                    aria-current={index === 0 ? 'true' : undefined}
                  >
                    {logo}
                  </span>
                ))}
              </div>
            </div>

            <div className="hero-info-bar page-container">
              <div className="hero-stats">
                {LANDING_CONTENT.stats.map((stat) => (
                  <div className="hero-stat" key={stat.label}>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
              <div className="hero-live" aria-label="Live event">
                <strong>{LANDING_CONTENT.liveBadge}</strong>
                <LiveIcon />
              </div>
              <div className="hero-copy">
                <p className="hero-supporting-headline">{LANDING_CONTENT.supportingHeadline}</p>
                <p className="hero-description-desktop">{LANDING_CONTENT.description}</p>
                <p className="hero-description hero-description--mobile">
                  {LANDING_CONTENT.mobileDescription}
                </p>
                <Link className="site-cta site-cta--primary hero-mobile-cta cta-slide-hover" to="/craftroom">
                  Try It Now <span aria-hidden="true">&rarr;</span>
                </Link>
                <ul className="hero-supporting-keywords" aria-label="Key capabilities">
                  {LANDING_CONTENT.supportingKeywords.map((keyword) => (
                    <li key={keyword}>{keyword}</li>
                  ))}
                </ul>
              </div>
              <Link className="site-cta site-cta--primary hero-signup hero-signup--bottom cta-slide-hover" to="/craftroom">
                <CtaSlideLabel text={LANDING_CONTENT.statsCta} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
