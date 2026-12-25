import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_PRIMARY, normalizeHex } from '@/lib/palette/palette'

interface ColorState {
  primary: string
  setPrimary: (value: string) => void
}

export const useColorStore = create<ColorState>()(
  persist(
    (set) => ({
      primary: DEFAULT_PRIMARY,
      setPrimary: (value) => {
        const primary = normalizeHex(value)
        if (primary) set({ primary })
      },
    }),
    {
      name: 'dr-color-studio',
      merge: (stored, current) => ({
        ...current,
        primary: normalizeHex((stored as Partial<ColorState> | undefined)?.primary) ?? current.primary,
      }),
    },
  ),
)
