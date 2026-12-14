import { Link } from 'react-router-dom'
import logo from '@/assets/logo.svg'
import './Footer.css'

const footerLinks = [
  {
    title: 'Design system builder',
    description: 'Build and manage design systems with shared visual decisions.',
    label: 'Open builder',
    to: '/design-systems',
  },
  {
    title: 'Design workspace',
    description: 'Create reusable UI components and connect them to your workflow.',
    label: 'Open workspace',
    to: '/craftroom',
  },
  {
    title: 'Gradient tools',
    description: 'Explore gradient tools that support your visual system.',
    label: 'Explore gradients',
    to: '/gradient',
  },
  {
    title: 'Get started',
    description: 'Sign in to save palettes and continue your design engineering workflow.',
    label: 'Sign in',
    to: '/login',
  },
] as const

export const Footer = () => (
  <footer className="site-footer" aria-label="Site footer">
    <div className="site-footer__canvas">
      <div className="site-footer__canvas-inner">
        <nav className="site-footer__directory-inner" aria-label="Footer">
          <div className="site-footer__brand">
            <Link to="/" className="site-footer__logo-link max-sm:inline-flex max-sm:min-h-11 max-sm:items-center" aria-label="Designer's Room home">
              <img src={logo} alt="Designer's Room" className="site-footer__logo" width="1985" height="347" loading="lazy" />
            </Link>
            <p>Design systems made clear, connected, and ready to build.</p>
            <div className="site-footer__brand-links">
              <Link to="/craftroom" className="site-cta site-cta--primary site-footer__cta">
                Open studio <span className="site-cta__arrow" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
          {footerLinks.map((item) => (
            <section className="site-footer__feature" key={item.title}>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <Link to={item.to} className="site-cta site-cta--outline site-footer__cta">
                {item.label}
                <span className="site-cta__arrow" aria-hidden="true">&rarr;</span>
              </Link>
            </section>
          ))}
        </nav>
        <img src={logo} alt="" aria-hidden="true" className="site-footer__watermark" width="1985" height="347" loading="lazy" />
        <div className="site-footer__bottom">
          <p>&copy; 2026 Designer&apos;s Room by Anvik Labs</p>
          <p>Design meets engineering.</p>
        </div>
      </div>
    </div>
  </footer>
)
