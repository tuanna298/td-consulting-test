import { useMutation } from '@tanstack/react-query'

import { API_KEY, API_URL } from '@/common/constant'
import { AppToast } from '@/components/custom/toast'
import { supabase } from '@/lib/supabase-client'
import { queryClient } from '@/main'

export const useAddCandidate = () => {
  return useMutation({
    mutationFn: async (candidate: {
      full_name: string
      job_requirement_id: string
      skills?: string[]
      resume: File
      status?: string
    }) => {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession()

      if (sessionError || !session?.access_token) {
        throw new Error('Not authenticated')
      }

      const formData = new FormData()
      formData.append('full_name', candidate.full_name)
      formData.append('job_requirement_id', candidate.job_requirement_id)
      formData.append('resume', candidate.resume)

      if (candidate.skills && candidate.skills.length > 0) {
        formData.append('skills', JSON.stringify(candidate.skills))
      }

      if (candidate.status) {
        formData.append('status', candidate.status)
      }

      const response = await fetch(`${API_URL}/functions/v1/add-candidate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          Apikey: API_KEY,
        },
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to add candidate')
      }

      return result.data
    },
    onSuccess: () => {
      AppToast.success('Candidate added successfully!')
      queryClient.invalidateQueries({ queryKey: ['candidates'] })
    },
    onError: (error) => {
      console.error('Add candidate error:', error)
      AppToast.error('Failed to add candidate', {
        description: error.message,
      })
    },
  })
}
