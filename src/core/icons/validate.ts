import { IconDocumentSchema } from './schema'
import type { IconDocument } from './types'

export function validateIconDocument(input: unknown): IconDocument { return IconDocumentSchema.parse(input) }
