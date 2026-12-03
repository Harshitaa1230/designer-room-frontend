import { IconDocumentSchema } from './schema'
import type { IconDocument } from './types'

export function migrateIconDocument(input: unknown): IconDocument {
  if (!input || typeof input !== 'object') throw new TypeError('Icon document must be an object.')
  const data = input as Record<string, unknown>
  const version = typeof data.version === 'number' ? data.version : 0
  if (version > 1) throw new RangeError(`Icon document version ${version} is newer than this studio supports.`)
  return IconDocumentSchema.parse({ ...data, version: 1 })
}
