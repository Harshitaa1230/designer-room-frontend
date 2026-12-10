import { useState } from 'react'
import { Link } from 'react-router-dom'
import logo from '@/assets/logo.svg'
import './Hero.css'

const LANDING_CONTENT = {
  brand: {title: 'Design', academy: 'Meets', headline: 'Engineering' },
  nav: ['Templates', 'Success', 'Categories', 'Pricing'],
  signup: 'Sign Up',
  liveBadge: 'BETA',
  profile: { name: 'Designers Room', handle: '@DesignersRoom', followers: '940 Followers' },
  logos: ['Color Studio', 'Gradient Studio', 'Typography Studio', 'Layout Studio',
    'Effect Studio', 'Component Studio', 'Icon Studio'
  ],
stats: [
  { value: '350+', label: 'Page Views' },
  { value: '100+', label: 'Sessions' },
],
  description:
    "All in one design and engineering platform for building design systems, creating reusable UI components and generating React & Tailwind CSS code",
} as const

function ReferenceNavbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="hero-nav">
      <Link className="hero-logo" to="/" aria-label="Designers Room home">
        <img src={logo} alt="Designers Room" className="hero-logo-img" />
      </Link>
      <button
        className="hero-menu-toggle"
        type="button"
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
      </button>
      <nav className={`hero-nav-links${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        {LANDING_CONTENT.nav.map((label, index) => (
          <a className={index === 0 ? 'is-active' : undefined} href="#hero-logos" key={label}>
            {label}
          </a>
        ))}
      </nav>
      <Link className="hero-signup hero-signup--nav" to="/login">
        {LANDING_CONTENT.signup}
      </Link>
    </header>
  )
}

function PenToolIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="nib" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D6E6FC" />
          <stop offset="1" stopColor="#7FAEEA" />
        </linearGradient>
      </defs>
      <path d="M24 6 H40 L52 30 L32 60 L12 30 Z" fill="url(#nib)" stroke="#6E9BDB" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 38 V58" stroke="#4F7FC4" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="32" cy="34" r="4" fill="#fff" stroke="#4F7FC4" strokeWidth="1.5" />
      <path d="M32 60 C20 62 10 56 4 48" stroke="#8DB6EE" strokeWidth="1" strokeDasharray="3 3" />
      <rect x="29.5" y="57.5" width="5" height="5" fill="#fff" stroke="#6E9BDB" />
      <rect x="1.5" y="45.5" width="5" height="5" fill="#fff" stroke="#6E9BDB" />
    </svg>
  )
}

function PresenterIcon() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M19 5h12v15H19zM16 11h-7v7h7m3-6-7 7m0 0v8m-4-8v8m4-8 6 2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="8" r="2.2" fill="currentColor" />
    </svg>
  )
}

function BranchArrowIcon() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M30 18H7m0 0 8-8m-8 8 8 8M18 18l7-6m-7 6 7 6" stroke="#2A2A2A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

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
      <svg className="hero-connector" viewBox="0 0 490 258" preserveAspectRatio="none" aria-hidden="true">
        <path d="M439 164h30q14 0 14 14v34q0 14-14 14h-89" />
      </svg>

      <div className="hero-row1">
        <div className="hero-top-extension hero-enter hero-enter--2" aria-hidden="true" />
        <div className="hero-brand-pill hero-enter hero-enter--1">
          <span>{LANDING_CONTENT.brand.title}</span>
        </div>
        <div className="hero-pen-orb hero-pop hero-enter--3" aria-hidden="true">
          <PenToolIcon />
        </div>
      </div>

      <div className="hero-pill hero-academy-pill hero-enter hero-enter--3">
        <span>{LANDING_CONTENT.brand.academy}</span>
      </div>
      <div className="hero-orb hero-sun-orb hero-pop hero-enter--4" aria-hidden="true">
        <span />
      </div>

      <div className="hero-pill hero-profile-pill hero-enter hero-enter--4" aria-label="Designers Room profile">
        <div className="hero-profile-card">
          <span className="hero-avatar" aria-hidden="true"><i /></span>
          <span className="hero-profile-copy">
            <strong>{LANDING_CONTENT.profile.name}</strong>
            <small>{LANDING_CONTENT.profile.handle}</small>
            <small>{LANDING_CONTENT.profile.followers}</small>
          </span>
        </div>
      </div>

      <div className="hero-presenter-orb hero-pop hero-enter--5" aria-hidden="true">
        <PresenterIcon />
      </div>
      <div className="hero-pill hero-teach-backbone hero-enter hero-enter--5" aria-hidden="true" />
      <div className="hero-pill hero-teach-pill hero-enter hero-enter--6">
        <h1 id="hero-heading">{LANDING_CONTENT.brand.headline}</h1>
      </div>
      <span className="hero-teach-dot" aria-hidden="true" />
      <div className="hero-bottom-orb hero-record-orb hero-pop hero-enter--8" aria-hidden="true">
        <span />
      </div>
      <div className="hero-bottom-orb hero-arrow-orb hero-pop hero-enter--9" aria-hidden="true">
        <BranchArrowIcon />
      </div>

      <span className="hero-decor hero-dot-orange hero-dot--1" aria-hidden="true" />
      <span className="hero-decor hero-dot-orange hero-dot--2" aria-hidden="true" />
      <span className="hero-decor hero-dot-orange hero-dot--4" aria-hidden="true" />
      <span className="hero-decor hero-dot-green hero-dot--5" aria-hidden="true" />
      <span className="hero-decor hero-dot-green hero-dot--6" aria-hidden="true" />
      <span className="hero-decor hero-dot-green hero-dot--7" aria-hidden="true" />
      <span className="hero-decor hero-dot-black hero-dot--8" aria-hidden="true" />
    </div>
  )
}

export function Hero() {
  return (
    <section className="hero-landing" aria-labelledby="hero-heading">
      <ReferenceNavbar />
      <div className="hero-canvas">
        <div className="hero-coordinate-plane">
          <HeroComposition />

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
          </div>

          <div className="hero-info-bar">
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
            <p>{LANDING_CONTENT.description}</p>
            <Link className="hero-signup hero-signup--bottom" to="/login">{LANDING_CONTENT.signup}</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
