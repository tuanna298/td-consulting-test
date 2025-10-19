import type { User } from '@supabase/supabase-js'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { getStorageKey } from '@/lib/utils'

export type AuthState = {
  user: User | null
  setUser: (user: User | null) => void
  clear: () => void
}

export const defaultAuthStore = Object.freeze({
  user: null,
})

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...defaultAuthStore,
      setUser: (user) => set({ user }),
      clear: () => set({ ...defaultAuthStore }),
    }),
    {
      name: getStorageKey('auth-store'),
      // tránh persist tạm thời các field không cần thiết
      partialize: (state) => ({ user: state.user }),
    }
  )
)
