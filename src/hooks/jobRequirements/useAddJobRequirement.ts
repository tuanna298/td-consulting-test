import { useMutation } from '@tanstack/react-query'

import { AppToast } from '@/components/custom/toast'
import { supabase } from '@/lib/supabase-client'
import { queryClient } from '@/main'

interface JobRequirementInput {
  position_name: string
  required_skills: string[]
  description?: string
}

export const useAddJobRequirement = () => {
  return useMutation({
    mutationFn: async (job: JobRequirementInput) => {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        throw new Error('Not authenticated')
      }

      const { data, error } = await supabase
        .from('job_requirements')
        .insert({
          position_name: job.position_name,
          required_skills: job.required_skills,
          description: job.description,
          user_id: user.id,
        })
        .select()
        .single()

      if (error) throw error

      return data
    },
    onSuccess: () => {
      AppToast.success('Job requirement added successfully!')
      queryClient.invalidateQueries({ queryKey: ['job-requirements'] })
    },
    onError: (error) => {
      console.error('Add job requirement error:', error)
      AppToast.error('Failed to add job requirement', {
        description: error.message,
      })
    },
  })
}
