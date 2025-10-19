import { useMutation } from '@tanstack/react-query'

import { AppToast } from '@/components/custom/toast'
import { supabase } from '@/lib/supabase-client'
import { useAuthStore } from '@/stores/useAuthStore'

export const useLogout = () => {
  const clearUser = useAuthStore((state) => state.clear)

  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signOut()
      if (error) throw new Error(error.message)
    },
    onSuccess: () => {
      clearUser()
      AppToast.success('Logged out successfully!')
    },
    onError: (error) => {
      console.error('Logout error:', error)
      AppToast.error('Logout failed', {
        description: error.message,
      })
    },
  })
}
