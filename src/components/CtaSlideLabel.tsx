type CtaSlideLabelProps = {
  text: string
  className?: string
}

function CtaArrow() {
  return (
    <svg
      className="cta-slide-arrow"
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M1 5h7.5M5.5 2 8.5 5 5.5 8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Sliding text CTA label.
 * Structure: viewport (clips) > track (moves) > two identical rows (measure the line).
 * The hover/focus trigger is the parent `.cta-slide-hover` (the actual link/button).
 */
export function CtaSlideLabel({ text, className }: CtaSlideLabelProps) {
  return (
    <span className={className ? `cta-slide-label ${className}` : 'cta-slide-label'}>
      <span className="cta-slide-track">
        <span className="cta-slide-row">
          <span className="cta-slide-text">{text}</span>
          <CtaArrow />
        </span>
        <span className="cta-slide-row" aria-hidden="true">
          <span className="cta-slide-text">{text}</span>
          <CtaArrow />
        </span>
      </span>
    </span>
  )
}
