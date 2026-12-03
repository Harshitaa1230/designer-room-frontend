import type { FontMeta } from './types'

export interface FontPairScore {
  score: number
  reasons: string[]
}

function closeness(left: number, right: number): number {
  return Math.max(0, 1 - Math.abs(left - right) / Math.max(1, Math.abs(left), Math.abs(right)))
}

function weightOverlap(a: number[], b: number[]): number {
  if (!a.length || !b.length) return 0
  const low = Math.max(Math.min(...a), Math.min(...b))
  const high = Math.min(Math.max(...a), Math.max(...b))
  const union = Math.max(...a, ...b) - Math.min(...a, ...b)
  return high < low ? 0 : union === 0 ? 1 : (high - low) / union
}

export function scorePair(a: FontMeta, b: FontMeta): FontPairScore {
  const reasons: string[] = []
  const categoryContrast = a.category === b.category ? 0.25 : 1
  if (categoryContrast === 1) reasons.push(`${a.category} and ${b.category} create useful contrast.`)
  else reasons.push('Matching font categories give the pair a consistent feel.')

  const xHeight = closeness(a.xHeight ?? 0.5, b.xHeight ?? 0.5)
  if (xHeight > 0.8) reasons.push('Their letter proportions are similar, which helps text sit evenly together.')
  else reasons.push('Their different letter proportions make the roles easier to distinguish.')

  const width = closeness(a.width ?? 0.5, b.width ?? 0.5)
  reasons.push(width > 0.75 ? 'Similar widths keep headings and paragraphs visually related.' : 'Different widths give headings a distinct voice.')

  const overlap = weightOverlap(a.weights, b.weights)
  reasons.push(overlap > 0.5 ? 'Both families support a useful range of shared weights.' : 'The families have different weight ranges, so use their supported weights intentionally.')

  const sharedTags = a.tags.filter((tag) => b.tags.includes(tag))
  const mood = sharedTags.length ? Math.min(1, sharedTags.length / 2) : 0.25
  reasons.push(sharedTags.length ? `They share the ${sharedTags.slice(0, 3).join(', ')} mood.` : 'Their mood tags add contrast rather than repeating the same tone.')

  const score = Math.round((categoryContrast * 0.3 + xHeight * 0.2 + width * 0.15 + overlap * 0.2 + mood * 0.15) * 100)
  return { score, reasons }
}

export function suggestPairs(font: FontMeta, catalog: FontMeta[], count = 5): Array<{ font: FontMeta; score: FontPairScore }> {
  return catalog
    .filter((candidate) => candidate.family !== font.family)
    .map((candidate) => ({ font: candidate, score: scorePair(font, candidate) }))
    .sort((a, b) => b.score.score - a.score.score || a.font.family.localeCompare(b.font.family))
    .slice(0, Math.max(0, count))
}
