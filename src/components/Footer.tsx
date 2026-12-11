import { Link } from 'react-router-dom'
import logo from '@/assets/logo.svg'
import './Footer.css'

const footerLinks = [
  {
    title: 'Color systems',
    description: 'Build palettes, scales and semantic color tokens.',
    label: 'Open Color Studio',
    to: '/craftroom',
  },
  {
    title: 'Gradient Studio',
    description: 'Shape expressive gradients and take them into code.',
    label: 'Explore gradients',
    to: '/gradient',
  },
  {
    title: 'Saved systems',
    description: 'Keep your design decisions together and ready to share.',
    label: 'View your systems',
    to: '/design-systems',
  },
  {
    title: 'AI developer handoff',
    description: 'Connect an MCP client to use your palette in a project.',
    label: 'Start building',
    to: '/craftroom',
  },
] as const

export const Footer = () => (
  <footer className="site-footer" aria-label="Site footer">
    <div className="site-footer__directory">
      <div className="site-footer__directory-inner">
        <div className="site-footer__brand">
          <Link to="/" className="site-footer__logo-link" aria-label="Designers Room home">
            <img src={logo} alt="Designers Room" className="site-footer__logo" />
          </Link>
          <p>Design systems made clear, connected and ready to build.</p>
          <div className="site-footer__brand-links">
            <Link to="/craftroom">Open studio</Link>
            <Link to="/login">Sign in</Link>
          </div>
        </div>

        <nav className="site-footer__features" aria-label="Explore Designers Room">
          {footerLinks.map((item) => (
            <section className="site-footer__feature" key={item.title}>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <Link to={item.to}>
                {item.label}<span aria-hidden="true">↗</span>
              </Link>
            </section>
          ))}
        </nav>
      </div>
    </div>

    <div className="site-footer__canvas">
      <div className="site-footer__canvas-inner">
        <Link to="/" className="site-footer__domain">Designers Room <span aria-hidden="true">↗</span></Link>
        <img src={logo} alt="" aria-hidden="true" className="site-footer__watermark" />
        <div className="site-footer__bottom">
          <p>© 2026 Designer&apos;s Room</p>
          <p>Practice is PORTFOLIO</p>
        </div>
      </div>
    </div>
  </footer>
)
