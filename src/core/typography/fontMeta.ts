import type { FontAxis, FontMeta } from './types'

function list(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).map((item) => item.trim()))]
}

function weightsFrom(input: Record<string, unknown>): number[] {
  const raw = Array.isArray(input.weights) ? input.weights : Array.isArray(input.variants) ? input.variants : []
  const weights = raw.map((item) => typeof item === 'number' ? item : Number.parseInt(String(item).replace(/[^0-9]/g, ''), 10))
    .filter((item) => Number.isFinite(item) && item >= 100 && item <= 1000)
  return [...new Set(weights)].sort((a, b) => a - b)
}

function axesFrom(value: unknown): FontAxis[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((axis) => {
    if (!axis || typeof axis !== 'object') return []
    const item = axis as Record<string, unknown>
    const tag = String(item.tag ?? item.axisTag ?? '').trim()
    const min = Number(item.min ?? item.minValue)
    const max = Number(item.max ?? item.maxValue)
    const defaultValue = Number(item.default ?? item.defaultValue)
    if (!tag || ![min, max, defaultValue].every(Number.isFinite) || max < min) return []
    return [{ tag, name: String(item.name ?? item.nameText ?? tag), min, default: Math.min(max, Math.max(min, defaultValue)), max }]
  })
}

export function normalizeFontMeta(input: unknown): FontMeta {
  if (!input || typeof input !== 'object') throw new TypeError('Font catalog entry must be an object.')
  const raw = input as Record<string, unknown>
  const family = String(raw.family ?? raw.name ?? '').trim()
  if (!family) throw new TypeError('Font catalog entry is missing a family name.')
  const axes = axesFrom(raw.axes)
  return {
    family,
    category: String(raw.category ?? 'sans-serif').toLowerCase(),
    weights: weightsFrom(raw),
    axes,
    subsets: list(raw.subsets),
    variable: raw.variable === true || axes.length > 0,
    license: String(raw.license ?? 'Unknown'),
    tags: list(raw.tags).map((tag) => tag.toLowerCase()),
    ...(Number.isFinite(Number(raw.xHeight)) ? { xHeight: Number(raw.xHeight) } : {}),
    ...(Number.isFinite(Number(raw.width)) ? { width: Number(raw.width) } : {}),
  }
}
