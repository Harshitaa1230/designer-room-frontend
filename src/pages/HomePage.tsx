import { Hero } from '@/components/Hero'
import { WorkflowSection } from '@/components/WorkflowSection'
import { PlatformHighlightsSection } from '@/components/PlatformHighlightsSection'
import { HomeFaqSection } from '@/components/HomeFaqSection'
import { ScreenBottomFade } from '@/components/ScreenBottomFade'
import { Seo } from '@/components/Seo'
import { HOME_DESCRIPTION, HOME_OG_IMAGE, HOME_OG_IMAGE_ALT, HOME_TITLE, SITE_URL, homepageJsonLd } from '@/components/seo-data'
import '@/components/Footer.css'

export function HomePage() {
  return (
    <div className="relative w-full">
      <Seo
        title={HOME_TITLE}
        description={HOME_DESCRIPTION}
        ogImage={HOME_OG_IMAGE}
        ogImageAlt={HOME_OG_IMAGE_ALT}
        jsonLd={homepageJsonLd(`${SITE_URL}/`)}
      />

      <div className="bg-[var(--neutral-background)]">
        <Hero />
      </div>
      <PlatformHighlightsSection />
      <WorkflowSection />
      <HomeFaqSection />
      <section className="home-cta-band" aria-labelledby="home-final-cta-title">
        <div className="home-cta-band__inner">
          <p className="home-cta-band__eyebrow">Get started</p>
          <h2 id="home-final-cta-title" className="home-cta-band__title">
            Bring your design and engineering workflow together
          </h2>
          <p className="home-cta-band__lede">
            Use Designer&apos;s Room to connect design systems, reusable components, and frontend development in one workflow.
          </p>
          <a href="/craftroom" className="site-cta site-cta--primary home-cta-band__cta">
            Start building free <span className="site-cta__arrow" aria-hidden="true">&rarr;</span>
          </a>
        </div>
      </section>
      <ScreenBottomFade />
    </div>
  )
}
