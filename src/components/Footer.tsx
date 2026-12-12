import { Link } from 'react-router-dom'
import logo from '@/assets/logo.svg'
import './Footer.css'

const footerLinks = [
  { title: 'Color systems', description: 'Build palettes, scales and semantic color tokens.', label: 'Open Color Studio', to: '/craftroom' },
  { title: 'Gradient Studio', description: 'Shape expressive gradients and take them into code.', label: 'Explore gradients', to: '/gradient' },
  { title: 'Saved systems', description: 'Keep your design decisions together and ready to share.', label: 'View your systems', to: '/design-systems' },
  { title: 'AI developer handoff', description: 'Connect an MCP client to use your palette in a project.', label: 'Start building', to: '/craftroom' },
] as const

// TODO: confirm the casing of “Practice is PORTFOLIO” with the brand owner.

export const Footer = () => (
  <footer className="site-footer" aria-label="Site footer">
    <div className="site-footer__canvas">
      <div className="site-footer__canvas-inner">
        <nav className="site-footer__directory-inner" aria-label="Footer">
          <div className="site-footer__brand">
            <Link to="/" className="site-footer__logo-link" aria-label="Designer’s Room home">
              <img src={logo} alt="Designer’s Room" className="site-footer__logo" />
            </Link>
            <p>Design systems made clear, connected and ready to build.</p>
            <div className="site-footer__brand-links">
              <Link to="/craftroom" className="site-cta site-cta--primary site-footer__cta">
                Open studio <span className="site-cta__arrow" aria-hidden="true">→</span>
              </Link>
              <Link to="/login" className="site-cta site-cta--outline site-footer__cta">
                Sign in <span className="site-cta__arrow" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          {footerLinks.map((item) => (
            <section className="site-footer__feature" key={item.title}>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <Link to={item.to} className="site-cta site-cta--outline site-footer__cta">
                {item.label}<span className="site-cta__arrow" aria-hidden="true">→</span>
              </Link>
            </section>
          ))}
        </nav>
        <img src={logo} alt="" aria-hidden="true" className="site-footer__watermark" />
        <div className="site-footer__bottom">
          <p>© 2026 Designer&apos;s Room</p>
          <p>Practice is PORTFOLIO</p>
        </div>
      </div>
    </div>
  </footer>
)
