import { useState } from 'react'
import {
  Blend,
  CaseSensitive,
  ChevronsLeft,
  ChevronsRight,
  Component,
  Layers3,
  LayoutGrid,
  Palette,
  Shapes,
  type LucideIcon,
} from 'lucide-react'

export type CraftroomStudio = 'color' | 'gradient' | 'typography' | 'layout' | 'effects' | 'components' | 'icons'

type StudioOption = {
  id: CraftroomStudio
  label: string
  description: string
  icon: LucideIcon
}

const STUDIO_GROUPS: { label: string; studios: StudioOption[] }[] = [
  {
    label: 'FOUNDATION',
    studios: [
      { id: 'color', label: 'Color Studio', description: 'Build a color system', icon: Palette },
      { id: 'gradient', label: 'Gradient Studio', description: 'Create and edit gradients', icon: Blend },
      { id: 'typography', label: 'Typography Studio', description: 'Set type, scale, rhythm', icon: CaseSensitive },
      { id: 'layout', label: 'Layout Studio', description: 'Spacing, grids, layouts', icon: LayoutGrid },
    ],
  },
  {
    label: 'APPEARANCE',
    studios: [
      { id: 'effects', label: 'Effect Studio', description: 'Shadows, surfaces, glass', icon: Layers3 },
      { id: 'components', label: 'Component Studio', description: 'Token-driven components', icon: Component },
    ],
  },
  {
    label: 'ASSETS',
    studios: [
      { id: 'icons', label: 'Icon Studio', description: 'Find and export SVG icons', icon: Shapes },
    ],
  },
]

function StudioRow({
  studio,
  selected,
  collapsed,
  onSelect,
}: {
  studio: StudioOption
  selected: boolean
  collapsed: boolean
  onSelect: (studio: CraftroomStudio) => void
}) {
  const { label, description, icon: Icon } = studio

  return (
    <button
      type="button"
      aria-label={label}
      aria-current={selected ? 'page' : undefined}
      onClick={() => onSelect(studio.id)}
      className={`group relative flex min-w-[172px] items-center gap-3 rounded-[10px] border px-2.5 py-2 text-left transition-[background-color,border-color,color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0b0b0b] lg:min-h-[44px] lg:w-full lg:min-w-0 lg:px-3 ${collapsed ? 'lg:w-11 lg:justify-center lg:px-0' : ''} ${selected ? 'border-white/[0.07] bg-[#1D1D1D] text-white' : 'border-transparent text-white/58 hover:border-white/[0.05] hover:bg-white/[0.035] hover:text-white/90'}`}
    >
      <span
        className={`absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-r-full bg-[var(--accent)] transition-opacity duration-150 ${selected ? 'opacity-100' : 'opacity-0'}`}
        aria-hidden="true"
      />
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-transparent transition-[background-color,border-color,color] duration-150 ${selected ? 'bg-white/[0.06] text-white/92' : 'bg-white/[0.04] text-white/52 group-hover:bg-white/[0.065] group-hover:text-white/78'}`}
      >
        <Icon className="size-[15px]" aria-hidden="true" />
      </span>
      <span className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
        <span className="block truncate text-[13px] font-medium leading-5 tracking-[-0.01em]">{label}</span>
        <span className={`block truncate pt-0.5 text-[11px] leading-4 tracking-[-0.005em] ${selected ? 'text-white/52' : 'text-white/34 group-hover:text-white/46'}`}>
          {description}
        </span>
      </span>
    </button>
  )
}

export function CraftroomSideNav({
  activeStudio,
  onSelect,
}: {
  activeStudio: CraftroomStudio
  onSelect: (studio: CraftroomStudio) => void
}) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`flex shrink-0 flex-col border-b border-white/10 bg-[#0b0b0b] transition-[width] duration-150 ease-out lg:h-full lg:border-b-0 lg:border-r ${collapsed ? 'lg:w-[72px]' : 'lg:w-[256px]'}`}
    >
      <nav
        aria-label="Craftroom studios"
        className={`flex min-h-0 gap-4 overflow-x-auto p-2 lg:min-h-0 lg:flex-1 lg:flex-col lg:gap-5 lg:overflow-x-visible lg:overflow-y-auto ${collapsed ? 'lg:px-2 lg:py-3' : 'lg:px-3 lg:py-4'}`}
      >
        {STUDIO_GROUPS.map((group) => (
          <section key={group.label} aria-labelledby={`craftroom-group-${group.label.toLowerCase()}`} className="flex gap-2 lg:flex-col lg:gap-1.5">
            <h2
              id={`craftroom-group-${group.label.toLowerCase()}`}
              className={`hidden px-2.5 pb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-white/30 lg:block ${collapsed ? 'lg:hidden' : ''}`}
            >
              {group.label}
            </h2>
            {group.studios.map((studio) => (
              <StudioRow
                key={studio.id}
                studio={studio}
                selected={activeStudio === studio.id}
                collapsed={collapsed}
                onSelect={onSelect}
              />
            ))}
          </section>
        ))}
      </nav>

      <div className={`hidden shrink-0 border-t border-white/[0.06] p-2 lg:flex ${collapsed ? 'justify-center' : 'justify-end'}`}>
        <button
          type="button"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => setCollapsed((current) => !current)}
          className="group relative inline-flex size-8 items-center justify-center rounded-[8px] border border-white/[0.06] bg-transparent text-white/38 transition-[background-color,border-color,color] duration-150 ease-out hover:border-white/10 hover:bg-white/[0.04] hover:text-white/82 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
        >
          {collapsed ? <ChevronsRight className="size-4" aria-hidden="true" /> : <ChevronsLeft className="size-4" aria-hidden="true" />}
          <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-white/[0.08] bg-[#141414] px-2 py-1 text-[10px] font-medium tracking-[0.01em] text-white/72 opacity-0 shadow-[0_8px_20px_rgba(0,0,0,0.35)] transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block">
            {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          </span>
        </button>
      </div>
    </aside>
  )
}
