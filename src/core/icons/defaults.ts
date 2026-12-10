import type { IconDef, IconStyle } from './types'

export function createDefaultIconStyle(): IconStyle {
  return { size: 24, unit: 'px', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', absoluteStroke: false, fill: 'none', color: 'currentColor', secondaryColor: '#A49B8C', opacity: 1, rotate: 0, flip: { h: false, v: false } }
}

const path = (d: string) => ({ tag: 'path' as const, attrs: { d } })
const line = (x1: number, y1: number, x2: number, y2: number) => ({ tag: 'line' as const, attrs: { x1, y1, x2, y2 } })
const circle = (cx: number, cy: number, r: number) => ({ tag: 'circle' as const, attrs: { cx, cy, r } })
const rect = (x: number, y: number, width: number, height: number) => ({ tag: 'rect' as const, attrs: { x, y, width, height, rx: 2 } })

export const ICON_CATALOG: IconDef[] = [
  { id: 'lucide:arrow-right', name: 'arrow-right', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M5 12h14'), path('m12 5 7 7-7 7')], tags: ['arrow', 'direction', 'next'], category: 'arrows', style: 'stroke' },
  { id: 'lucide:arrow-left', name: 'arrow-left', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M19 12H5'), path('m12 19-7-7 7-7')], tags: ['arrow', 'direction', 'back', 'previous'], category: 'arrows', style: 'stroke' },
  { id: 'lucide:arrow-up', name: 'arrow-up', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M12 19V5'), path('m5 12 7-7 7 7')], tags: ['arrow', 'direction'], category: 'arrows', style: 'stroke' },
  { id: 'lucide:arrow-down', name: 'arrow-down', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M12 5v14'), path('m19 12-7 7-7-7')], tags: ['arrow', 'direction'], category: 'arrows', style: 'stroke' },
  { id: 'lucide:check', name: 'check', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M20 6 9 17l-5-5')], tags: ['success', 'done', 'tick'], category: 'status', style: 'stroke' },
  { id: 'lucide:x', name: 'x', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M18 6 6 18'), path('m6 6 12 12')], tags: ['close', 'cancel', 'delete', 'remove'], category: 'actions', style: 'stroke' },
  { id: 'lucide:search', name: 'search', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [circle(11, 11, 8), path('m21 21-4.35-4.35')], tags: ['find', 'magnify'], category: 'actions', style: 'stroke' },
  { id: 'lucide:settings', name: 'settings', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [circle(12, 12, 3), path('m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z')], tags: ['cog', 'preferences', 'tools'], category: 'navigation', style: 'stroke' },
  { id: 'lucide:home', name: 'home', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('m3 10 9-7 9 7'), path('M5 9v12h14V9'), path('M9 21v-8h6v8')], tags: ['house', 'dashboard'], category: 'navigation', style: 'stroke' },
  { id: 'lucide:trash', name: 'trash', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M3 6h18'), path('M8 6V4h8v2'), path('m19 6-1 14H6L5 6'), line(10, 11, 10, 17), line(14, 11, 14, 17)], tags: ['delete', 'bin', 'remove'], category: 'actions', style: 'stroke' },
  { id: 'lucide:heart', name: 'heart', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z')], tags: ['favorite', 'like'], category: 'actions', style: 'stroke' },
  { id: 'lucide:user', name: 'user', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [circle(12, 8, 4), path('M5 21a7 7 0 0 1 14 0')], tags: ['account', 'profile', 'person'], category: 'people', style: 'stroke' },
  { id: 'lucide:bell', name: 'bell', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9'), path('M10 21h4')], tags: ['notification', 'alert'], category: 'communication', style: 'stroke' },
  { id: 'lucide:calendar', name: 'calendar', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M8 2v4'), path('M16 2v4'), path('M3 10h18'), path('M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z')], tags: ['date', 'schedule'], category: 'time', style: 'stroke' },
  { id: 'lucide:mail', name: 'mail', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [rect(2, 4, 20, 16), path('m22 7-10 6L2 7')], tags: ['email', 'message'], category: 'communication', style: 'stroke' },
  { id: 'lucide:download', name: 'download', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'), path('m7 10 5 5 5-5'), path('M12 15V3')], tags: ['save', 'export', 'arrow'], category: 'files', style: 'stroke' },
  { id: 'lucide:upload', name: 'upload', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'), path('m17 8-5-5-5 5'), path('M12 3v12')], tags: ['import', 'arrow'], category: 'files', style: 'stroke' },
  { id: 'lucide:plus', name: 'plus', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M12 5v14'), path('M5 12h14')], tags: ['add', 'create'], category: 'actions', style: 'stroke' },
  { id: 'lucide:menu', name: 'menu', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M4 6h16'), path('M4 12h16'), path('M4 18h16')], tags: ['navigation', 'hamburger'], category: 'navigation', style: 'stroke' },
  { id: 'lucide:star', name: 'star', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z')], tags: ['favorite', 'rating'], category: 'status', style: 'stroke' },
  { id: 'lucide:info', name: 'info', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [circle(12, 12, 10), line(12, 11, 12, 16), circle(12, 7, 0.5)], tags: ['help', 'information'], category: 'status', style: 'stroke' },
  { id: 'lucide:edit', name: 'edit', set: 'lucide', license: 'ISC', viewBox: '0 0 24 24', nodes: [path('M12 20h9'), path('M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z')], tags: ['pencil', 'write', 'change'], category: 'actions', style: 'stroke' },
]

export const ICON_SYNONYMS: Record<string, string[]> = { trash: ['delete', 'bin', 'remove'], home: ['house'], settings: ['cog', 'preferences'], arrow: ['direction', 'next'], mail: ['email', 'message'] }
