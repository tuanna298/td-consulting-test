import { useMutation } from '@tanstack/react-query'

import { AppToast } from '@/components/custom/toast'
import { supabase } from '@/lib/supabase-client'

type SignUpData = {
  name: string
  email: string
  password: string
}

export const useSignUp = () => {
  return useMutation({
    mutationFn: async (data: SignUpData) => {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.name,
          },
        },
      })

      if (authError) throw new Error(authError.message)

      return authData
    },
    onSuccess: () => {
      AppToast.success('Account created successfully!', {
        description: 'Please check your email to confirm your account.',
      })
    },
    onError: (error) => {
      console.error('Sign up error:', error)
      AppToast.error('Sign up failed', {
        description: error.message,
      })
    },
  })
}
