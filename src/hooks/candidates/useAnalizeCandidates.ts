import { useQuery } from '@tanstack/react-query'

import { API_KEY, API_URL } from '@/common/constant'
import { supabase } from '@/lib/supabase-client'

export interface AnalyticsResponse {
  totalCandidates: number
  statusRatios: Record<string, { count: number; percentage: number }>
  topPositions: Array<{ position: string; count: number }>
  newCandidatesLast7Days: number
  lastUpdated: string
}

export const useAnalizeCandidates = () => {
  const queryKey = ['candidates', 'candidate-analytics']

  const { data, error, isLoading, isFetching, refetch, status } =
    useQuery<AnalyticsResponse>({
      queryKey,
      queryFn: async () => {
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (!session?.access_token) {
          throw new Error('No access token found')
        }

        const res = await fetch(`${API_URL}/functions/v1/analytics`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            apikey: API_KEY,
          },
        })

        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.error || 'Failed to fetch analytics')
        }

        return res.json()
      },
      staleTime: 1000 * 60 * 5,
      retry: 1,
    })

  return {
    data,
    isLoading,
    isError: status === 'error',
    isFetching,
    error,
    refetch,
  }
}
