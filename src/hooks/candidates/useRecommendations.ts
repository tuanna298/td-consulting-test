import { useQuery } from '@tanstack/react-query'

import { API_KEY, API_URL } from '@/common/constant'
import { supabase } from '@/lib/supabase-client'

interface RecommendedCandidate {
  id: string
  full_name: string
  applied_position: string
  skills: string[]
  matching_score: number
  status: string
  matchedSkills: string[]
  missingSkills: string[]
  created_at: string
}

interface RecommendationResponse {
  job_requirement_id: string
  position: string
  totalCandidates: number
  recommendations: RecommendedCandidate[]
  requiredSkills: string[]
}

export const useRecommendations = (
  jobRequirementId: string,
  enabled = true
) => {
  return useQuery({
    queryKey: ['recommendations', jobRequirementId],
    queryFn: async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session?.access_token) {
        throw new Error('No access token')
      }

      const response = await fetch(
        `${API_URL}/functions/v1/recommend?job_requirement_id=${encodeURIComponent(
          jobRequirementId
        )}`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            Apikey: API_KEY,
          },
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch recommendations')
      }

      return (await response.json()) as RecommendationResponse
    },
    enabled: !!jobRequirementId && enabled,
  })
}
