import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import './ToolsShowcaseSection.css'

const SECTION_CONTENT = {
  wordmark: "Designer's Room",
  tools: [
    { label: 'Gradient Studio', color: '#5ED9C4', icon: 'gradient' },
    { label: 'Typography', color: '#B9B6F5', icon: 'type' },
    { label: 'Spacing', color: '#F8C9A8', icon: 'spacing' },
    { label: 'Effects', color: '#F6B8D2', icon: 'effects' },
    { label: 'Components', color: '#A9CBF7', icon: 'components' },
    { label: 'Export', color: '#FFE29A', icon: 'export' },
  ],
} as const

type ToolIconName = (typeof SECTION_CONTENT.tools)[number]['icon']

function ToolIcon({ name }: { name: ToolIconName }) {
  const paths: Record<ToolIconName, ReactNode> = {
    gradient: <path d="M4 18 20 6M5 7h.01M12 12h.01M19 17h.01" />,
    type: <path d="M5 6h14M12 6v12m-4 0h8" />,
    spacing: <path d="M5 6h14M8 12h8m-11 6h14M5 4v4m14-4v4M5 16v4m14-4v4" />,
    effects: <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm6 11 .8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14Z" />,
    components: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
    export: <path d="M12 15V4m-4 4 4-4 4 4M5 13v6h14v-6" />,
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 4h16v16H4z" />
      {paths[name]}
    </svg>
  )
}

function wheelPosition(offset: number) {
  const distance = Math.abs(offset)
  if (distance === 0) {
    return { x: '0em', y: '0em', rotate: '0deg', opacity: 1, blur: '0px', scale: 1 }
  }
  if (distance === 1) {
    return { x: '0.7em', y: `${offset * 2.6}em`, rotate: `${offset * -12}deg`, opacity: 0.5, blur: '0.3px', scale: 0.92 }
  }
  if (distance === 2) {
    return { x: '2.2em', y: `${offset * 2.5}em`, rotate: `${offset * -10}deg`, opacity: 0.25, blur: '1px', scale: 0.84 }
  }
  return { x: '3.5em', y: `${offset * 2.5}em`, rotate: `${offset * -7}deg`, opacity: 0, blur: '1.5px', scale: 0.8 }
}

export function ToolsShowcaseSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const count = SECTION_CONTENT.tools.length

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(media.matches)
    updatePreference()
    media.addEventListener('change', updatePreference)
    return () => media.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    if (paused || reducedMotion) return
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % count), 2200)
    return () => window.clearInterval(timer)
  }, [count, paused, reducedMotion])

  return (
    <section className="tools-showcase" aria-labelledby="tools-showcase-title">
      <div className="tools-showcase__content">
        <h2 className="tools-showcase__wordmark" id="tools-showcase-title">{SECTION_CONTENT.wordmark}</h2>

        <div className="tools-showcase__right">
          <ul
            className="tools-showcase__wheel"
            aria-label="Design tools"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {SECTION_CONTENT.tools.map((tool, index) => {
              const offset = ((index - activeIndex + count / 2) % count + count) % count - count / 2
              const position = wheelPosition(offset)
              const active = index === activeIndex

              return (
                <li
                  className="tools-showcase__row"
                  key={tool.label}
                  aria-current={active ? 'true' : undefined}
                  style={{
                    '--wheel-x': position.x,
                    '--wheel-y': position.y,
                    '--wheel-rotate': position.rotate,
                    '--wheel-opacity': position.opacity,
                    '--wheel-blur': position.blur,
                    '--wheel-scale': position.scale,
                    '--tile-color': tool.color,
                  } as CSSProperties}
                >
                  <button
                    className="tools-showcase__button"
                    type="button"
                    onClick={() => setActiveIndex(index)}
                  >
                    <span className="tools-showcase__tile"><ToolIcon name={tool.icon} /></span>
                    <span>{tool.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
