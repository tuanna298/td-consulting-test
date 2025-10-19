import { useMutation } from '@tanstack/react-query'

import { API_KEY, API_URL } from '@/common/constant'
import { AppToast } from '@/components/custom/toast'
import { supabase } from '@/lib/supabase-client'
import { queryClient } from '@/main'

export const useChangeCandidateStatus = () => {
  return useMutation({
    mutationFn: async (candidateId: string) => {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession()

      if (sessionError || !session?.access_token) {
        throw new Error('Not authenticated')
      }

      const response = await fetch(`${API_URL}/functions/v1/update-status`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
          Apikey: API_KEY,
        },
        body: JSON.stringify({ candidate_id: candidateId }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update candidate status')
      }

      return result.data
    },
    onSuccess: (data) => {
      AppToast.success('Candidate status updated!', {
        description: `Status changed from ${data.previous_status} to ${data.new_status}`,
      })
      queryClient.invalidateQueries({ queryKey: ['candidates'] })
    },
    onError: (error) => {
      console.error('Change candidate status error:', error)
      AppToast.error('Failed to update candidate status', {
        description: error.message,
      })
    },
  })
}
