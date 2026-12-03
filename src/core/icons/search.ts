import { ICON_SYNONYMS } from './defaults'
import type { IconDef, IconSearchFilters } from './types'

export function searchIcons(icons: IconDef[], query: string, filters: IconSearchFilters = {}): IconDef[] {
  const normalized = query.trim().toLowerCase()
  const words = normalized.split(/\s+/).filter(Boolean)
  return icons.filter((icon) => (!filters.set || icon.set === filters.set) && (!filters.style || icon.style === filters.style) && (!filters.category || icon.category === filters.category) && (!filters.license || icon.license === filters.license))
    .map((icon) => {
      const name = icon.name.toLowerCase()
      const tags = icon.tags.map((tag) => tag.toLowerCase())
      const aliases = ICON_SYNONYMS[name] ?? Object.entries(ICON_SYNONYMS).filter(([, values]) => values.includes(name)).map(([key]) => key)
      let score = 0
      for (const word of words) {
        if (name === word) score += 300
        else if (name.startsWith(word)) score += 200
        else if (tags.includes(word) || aliases.includes(word)) score += 100
        else if (name.includes(word)) score += 50
        else if (tags.some((tag) => tag.includes(word)) || aliases.some((alias) => alias.includes(word))) score += 25
        else if (levenshtein(name, word) <= 2) score += 10
        else score = -10000
      }
      return { icon, score }
    })
    .filter(({ score }) => !words.length || score > 0)
    .sort((a, b) => b.score - a.score || a.icon.name.localeCompare(b.icon.name))
    .map(({ icon }) => icon)
}

function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1))
      previous = current
    }
  }
  return row[b.length]
}

export function similarIcons(icon: IconDef, catalog: IconDef[], count = 8): IconDef[] {
  const tags = new Set(icon.tags)
  return catalog.filter((candidate) => candidate.id !== icon.id)
    .map((candidate) => ({ candidate, score: candidate.tags.filter((tag) => tags.has(tag)).length }))
    .sort((a, b) => b.score - a.score || a.candidate.name.localeCompare(b.candidate.name))
    .slice(0, count).map(({ candidate }) => candidate)
}
