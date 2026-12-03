import { Link } from 'react-router-dom'

const PlayGlyph = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 size-6" aria-hidden="true">
    <path d="M8 5.14v13.72c0 .8.87 1.3 1.56.9l10.4-6.86a1.05 1.05 0 0 0 0-1.8L9.56 4.24A1.05 1.05 0 0 0 8 5.14Z" />
  </svg>
)

export const Hero = () => {
  return (
    <section className="hero relative overflow-hidden px-6 pt-36 pb-24 sm:pt-40 sm:pb-32 md:pt-48 md:pb-40">
      {/* Ambient arc. The hero canvas stays dark in both themes, so the cut-out
          matches the canvas rather than the page background.
          No overflow-hidden here: clipping the blurred blobs at this box's edge
          caused a visible vertical seam (blur cut hard at the clip boundary). */}
      <div
        className="pointer-events-none absolute -top-24 right-0 h-[550px] w-[650px] select-none md:-right-12 md:h-[750px] md:w-[950px] lg:w-[1100px]"
        aria-hidden="true"
      >
        <div className="absolute top-0 right-0 h-full w-full rounded-full bg-[radial-gradient(ellipse_at_70%_25%,var(--hero-glow-hot)_0%,var(--accent)_35%,var(--hero-glow-shadow)_55%,transparent_75%)] opacity-60 blur-[100px] filter" />
        <div className="animate-ambient-glow absolute top-10 right-4 h-[350px] w-[450px] rounded-full bg-[radial-gradient(circle_at_65%_35%,var(--accent-strong)_10%,var(--accent)_35%,var(--hero-glow-deep)_60%,transparent_75%)] opacity-85 blur-[60px] filter md:right-16 md:h-[550px] md:w-[700px]" />
        <div className="absolute top-16 right-10 h-[200px] w-[280px] rounded-full bg-[radial-gradient(ellipse_at_60%_30%,var(--hero-glow-bright)_0%,var(--accent)_50%,transparent_70%)] opacity-70 blur-[40px] filter md:right-32 md:h-[300px] md:w-[420px]" />
        {/* Cut-out that carves the crescent — matches page background */}
        <div className="absolute top-36 right-36 h-[260px] w-[360px] rounded-full bg-[var(--hero-cutout)] opacity-95 blur-[50px] filter md:right-64 md:h-[400px] md:w-[540px]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12 xl:gap-16">
        <div className="flex flex-col items-start text-left">
          <h1 className="max-w-[300px] text-[34px] leading-[1.12] font-semibold tracking-[-0.03em] text-[#fffaee] light:text-[var(--text-primary)] [text-wrap:balance] sm:max-w-none sm:text-5xl sm:leading-[1.08] md:text-6xl lg:text-[52px] xl:text-[68px]">
            <span className="block">Where Design</span>
            <span className="mt-0.5 block">Meets Engineering</span>
          </h1>

          <p className="mt-5 max-w-[325px] text-[13px] leading-[1.64] font-[450] tracking-normal text-white/95 light:text-[var(--text-soft)] light:[text-shadow:none] [text-shadow:0_1px_14px_rgba(0,0,0,.4)] [text-wrap:pretty] sm:mt-7 sm:max-w-[560px] sm:text-base sm:leading-relaxed md:text-lg">
            Everything that took us years to figure out, organized in one place —
            <br className="hidden sm:inline" />
            without the fluff.
          </p>

          {/* CTAs — mb-2 reserves room for the 3D edge shadow */}
          <div className="mt-8 mb-2 flex flex-row items-center justify-start gap-2 sm:gap-3">
            <Link
              to="/login"
              className="btn-3d inline-flex items-center justify-center gap-1.5 px-3 py-3 text-xs whitespace-nowrap sm:gap-2 sm:px-6 sm:py-3.5 sm:text-sm"
            >
              Start Practising →
            </Link>
          </div>
        </div>

        {/* Video placeholder — swap the inner frame for a <video> or embed when ready */}
        <figure className="w-full">
          <div className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-card)] bg-[var(--glass-bg)] shadow-[0_28px_80px_-36px_rgba(0,0,0,0.7)] backdrop-blur-xl">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_72%_18%,var(--accent-soft),transparent_62%)]"
            />

            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/70 px-2.5 py-1 text-[10px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase backdrop-blur">
              <span className="size-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              Studio walkthrough
            </span>

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <span className="flex size-16 items-center justify-center rounded-full border border-[var(--border-card-hover)] bg-[var(--bg-card)]/80 text-[var(--accent-text)] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.8)] backdrop-blur transition-transform duration-300 group-hover:scale-105 sm:size-20">
                <PlayGlyph />
              </span>
              <span className="text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
                Video coming soon
              </span>
            </div>

            <span className="absolute inset-x-4 bottom-4 flex items-center justify-between text-[10px] tracking-[0.14em] text-[var(--text-faint)] uppercase">
              <span>Designers Room</span>
              <span>Preview</span>
            </span>
          </div>
        </figure>
      </div>
    </section>
  )
}
