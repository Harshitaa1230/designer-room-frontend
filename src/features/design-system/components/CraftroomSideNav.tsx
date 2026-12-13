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

export type CraftroomStudio =
  'color' | 'gradient' | 'typography' | 'layout' | 'effects' | 'components' | 'icons'

type StudioOption = {
  id: CraftroomStudio
  label: string
  description: string
  icon: LucideIcon
}

const STUDIO_GROUPS: { label: string; studios: StudioOption[] }[] = [
  {
    label: 'FOUNDATIONS',
    studios: [
      { id: 'color', label: 'Color Studio', description: 'Build a color system', icon: Palette },
      {
        id: 'gradient',
        label: 'Gradient Studio',
        description: 'Create and edit gradients',
        icon: Blend,
      },
      {
        id: 'typography',
        label: 'Typography Studio',
        description: 'Set type, scale, rhythm',
        icon: CaseSensitive,
      },
      {
        id: 'layout',
        label: 'Layout Studio',
        description: 'Spacing, grids, layouts',
        icon: LayoutGrid,
      },
    ],
  },
  {
    label: 'APPEARANCE',
    studios: [
      {
        id: 'effects',
        label: 'Effect Studio',
        description: 'Shadows, surfaces, glass',
        icon: Layers3,
      },
      {
        id: 'components',
        label: 'Component Studio',
        description: 'Token-driven components',
        icon: Component,
      },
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
      data-studio={studio.id}
      aria-label={label}
      aria-current={selected ? 'page' : undefined}
      title={collapsed ? label : undefined}
      onClick={() => onSelect(studio.id)}
      className={selected ? 'craftroom-studio is-active' : 'craftroom-studio'}
    >
      <span className="craftroom-studio__indicator" aria-hidden="true" />
      <span className="craftroom-studio__icon" aria-hidden="true">
        <Icon />
      </span>
      <span className="craftroom-studio__copy">
        <span className="craftroom-studio__title">{label}</span>
        <span className="craftroom-studio__description">{description}</span>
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
  const collapseLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar'

  return (
    <aside className={collapsed ? 'craftroom-side-nav is-collapsed' : 'craftroom-side-nav'}>
      <nav
        id="craftroom-studios-nav"
        aria-label="Craftroom studios"
        className="craftroom-side-nav__nav"
      >
        {STUDIO_GROUPS.map((group) => (
          <section key={group.label} aria-label={group.label} className="craftroom-side-nav__group">
            <h2 className="craftroom-side-nav__heading">{group.label}</h2>
            <div className="craftroom-side-nav__items">
              {group.studios.map((studio) => (
                <StudioRow
                  key={studio.id}
                  studio={studio}
                  selected={activeStudio === studio.id}
                  collapsed={collapsed}
                  onSelect={onSelect}
                />
              ))}
            </div>
          </section>
        ))}
      </nav>

      <div className="craftroom-side-nav__footer">
        <button
          type="button"
          aria-label={collapseLabel}
          aria-expanded={!collapsed}
          aria-controls="craftroom-studios-nav"
          title={collapseLabel}
          onClick={() => setCollapsed((current) => !current)}
          className="craftroom-side-nav__collapse"
        >
          {collapsed ? <ChevronsRight aria-hidden="true" /> : <ChevronsLeft aria-hidden="true" />}
          <span className="craftroom-side-nav__tooltip" aria-hidden="true">
            {collapseLabel}
          </span>
        </button>
      </div>
    </aside>
  )
}
