import type { MouseEventHandler } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import './SignatureCtaButton.css'

type SignatureCtaButtonProps = {
  label: string
  /** Internal routes render as a router Link; absolute/external URLs as an anchor. */
  href?: string
  onClick?: MouseEventHandler<HTMLElement>
  showArrow?: boolean
  className?: string
}

export function SignatureCtaButton({
  label,
  href,
  onClick,
  showArrow = true,
  className,
}: SignatureCtaButtonProps) {
  const classes = cn(
    'signature-cta',
    !showArrow && 'signature-cta--text-only',
    className,
  )

  const content = (
    <>
      <span className="signature-cta__label">{label}</span>
      {showArrow ? (
        <span className="signature-cta__disc" aria-hidden="true">
          <ArrowUpRight className="signature-cta__arrow" strokeWidth={2} />
        </span>
      ) : null}
    </>
  )

  if (href) {
    return href.startsWith('/') ? (
      <Link to={href} onClick={onClick} className={classes}>
        {content}
      </Link>
    ) : (
      <a href={href} onClick={onClick} className={classes}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  )
}
