import { useMutation } from '@tanstack/react-query'

import { AppToast } from '@/components/custom/toast'
import { supabase } from '@/lib/supabase-client'

type SignInData = {
  email: string
  password: string
}

export const useLogin = () => {
  return useMutation({
    mutationFn: async (data: SignInData) => {
      const { data: res, error } = await supabase.auth.signInWithPassword(data)
      if (error) throw new Error(error.message)
      return res
    },
    onSuccess: () => {
      AppToast.success('Logged in successfully!')
    },
    onError: (error) => {
      console.error('Login error:', error)
      AppToast.error('Login failed', {
        description: error.message,
      })
    },
  })
}
