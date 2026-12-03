import { Link } from 'react-router-dom'

const PlayGlyph = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M8 5.14v13.72c0 .8.87 1.3 1.56.9l10.4-6.86a1.05 1.05 0 0 0 0-1.8L9.56 4.24A1.05 1.05 0 0 0 8 5.14Z" />
  </svg>
)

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

        {/* Showcase — swap the inner frame for a <video> or embed when ready */}
        <figure className="relative mt-12 w-full max-w-5xl sm:mt-16">
          <div
            aria-hidden="true"
            className="absolute -inset-x-8 -top-10 -bottom-16 bg-[radial-gradient(ellipse_at_center,var(--accent-soft),transparent_70%)]"
          />

          {/* Opaque surface instead of backdrop-blur: reading back the animated
              canvas behind a 1024px-wide blur is the main scroll-jank cost. */}
          <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] shadow-[0_40px_120px_-48px_rgba(0,0,0,0.85)] sm:aspect-video sm:rounded-3xl">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_16%,var(--accent-soft),transparent_58%)]"
            />

            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-inset)] px-2.5 py-1 text-[10px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase sm:top-5 sm:left-5">
              <span className="size-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              Studio walkthrough
            </span>

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 sm:gap-5">
              <span className="flex size-16 items-center justify-center rounded-full border border-[var(--border-card-hover)] bg-[var(--bg-inset)] text-[var(--accent-text)] shadow-[0_16px_40px_-14px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-105 sm:size-24">
                <PlayGlyph className="ml-0.5 size-6 sm:ml-1 sm:size-9" />
              </span>
              <span className="text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
                Video coming soon
              </span>
            </div>

            <span className="absolute inset-x-4 bottom-4 flex items-center justify-between text-[10px] tracking-[0.14em] text-[var(--text-faint)] uppercase sm:inset-x-6 sm:bottom-5">
              <span>Designers Room</span>
              <span>Preview</span>
            </span>
          </div>
        </figure>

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
