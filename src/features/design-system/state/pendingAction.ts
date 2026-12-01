import type { ExportFormat } from '@/features/design-system/api/designSystems'

export type PendingBuilderAction =
  | { kind: 'save' }
  | { kind: 'export'; format: ExportFormat }
  | { kind: 'share' }
  | { kind: 'fork'; systemId: string }

const STORAGE_KEY = 'designers-room-pending-builder-action'

export function rememberPendingBuilderAction(action: PendingBuilderAction): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(action))
  } catch {
    // Session storage may be blocked; the redirect still returns to the editor.
  }
}

export function consumePendingBuilderAction(): PendingBuilderAction | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    window.sessionStorage.removeItem(STORAGE_KEY)
    return JSON.parse(raw) as PendingBuilderAction
  } catch {
    return null
  }
}
