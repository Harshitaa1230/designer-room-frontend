import { Link } from 'react-router-dom'

const STUDIOS = [
  { label: 'Craftroom', to: '/craftroom', primary: true },
  { label: 'Gradient Studio', to: '/gradient' },
  { label: 'Typography', to: '/craftroom?studio=typography' },
  { label: 'Layout', to: '/craftroom?studio=layout' },
  { label: 'Effects', to: '/craftroom?studio=effects' },
  { label: 'Components', to: '/craftroom?studio=components' },
  { label: 'Icons', to: '/craftroom?studio=icons' },
]

export const Hero = () => {
  return (
    <section className="hero relative overflow-hidden px-6 pt-36 pb-24 sm:pt-40 sm:pb-28 md:pt-48 md:pb-32">
      {/* Centered ambient glow. The hero canvas stays dark in both themes, so the
          cut-out matches the canvas rather than the page background. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[820px] select-none"
        aria-hidden="true"
      >
        {/* A light blur hides the sRGB banding rings these large radials show
            against the dark canvas. The layers are static so the blur is
            rasterized once and only composited while scrolling; the animated
            layer breathes via opacity so it never forces a re-blur. */}
        <div className="absolute top-[-140px] left-1/2 h-[640px] w-[980px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,var(--hero-glow-hot)_0%,var(--accent)_28%,var(--hero-glow-shadow)_52%,transparent_72%)] opacity-45 blur-[80px]" />
        <div className="animate-ambient-glow absolute top-[30px] left-1/2 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,var(--accent-strong)_8%,var(--accent)_30%,var(--hero-glow-deep)_55%,transparent_74%)] opacity-60 blur-[60px] will-change-[opacity]" />
        <div className="absolute top-[220px] left-1/2 h-[300px] w-[560px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,var(--hero-glow-bright)_0%,var(--accent)_45%,transparent_72%)] opacity-35 blur-[50px]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center text-center">
        <h1 className="max-w-[900px] text-[40px] leading-[1.04] font-semibold tracking-[-0.035em] text-[#fffaee] light:text-[var(--text-primary)] [text-wrap:balance] sm:text-6xl sm:leading-[1.02] md:text-7xl lg:text-[88px] xl:text-[96px]">
          <span className="block">Where Design</span>
          <span className="mt-0.5 block">Meets Engineering</span>
        </h1>

        <p className="mt-5 max-w-[640px] text-sm leading-[1.64] font-[450] tracking-normal text-white/90 light:text-[var(--text-soft)] light:[text-shadow:none] [text-shadow:0_1px_14px_rgba(0,0,0,.4)] [text-wrap:pretty] sm:mt-6 sm:text-base sm:leading-relaxed md:text-lg">
          Everything that took us years to figure out, organized in one place — without the fluff.
        </p>

        {/* Studio suggestions */}
        <p className="mt-10 text-[10px] font-semibold tracking-[0.24em] text-[var(--text-faint)] uppercase sm:mt-12">
          Explore the studios
        </p>
        <nav
          aria-label="Explore Designers Room studios"
          className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
        >
          {STUDIOS.map((studio) => (
            <Link
              key={studio.label}
              to={studio.to}
              className={
                studio.primary
                  ? 'inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-medium text-[#fffaee] transition-colors hover:bg-[var(--accent-soft-hover)] light:text-[var(--accent-text)]'
                  : 'inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#fffaee]/70 transition-colors hover:border-[var(--border-accent)] hover:bg-[var(--accent-soft)] hover:text-[#fffaee] light:border-black/10 light:bg-white/55 light:text-zinc-600 light:hover:border-[var(--border-accent)] light:hover:bg-[var(--accent-soft)] light:hover:text-[var(--accent-text)]'
              }
            >
              {studio.primary && (
                <span className="size-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              )}
              {studio.label}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}
