import { useInfiniteQuery } from '@tanstack/react-query'
import { useCallback, useMemo, useState } from 'react'

import { API_KEY, API_URL } from '@/common/constant'
import { supabase } from '@/lib/supabase-client'
import type { Candidate } from '@/types'

export interface CandidateFilters {
  search?: string
  status?: string
  position?: string
  dateFrom?: string
  dateTo?: string
  sortBy?: 'created_at' | 'full_name'
  sortOrder?: 'asc' | 'desc'
  pageSize?: number
}

interface PaginationInfo {
  cursor: string | null
  hasMore: boolean
  pageSize: number
  total: number
}

interface ApiResponse {
  data: Candidate[]
  pagination: PaginationInfo
}

export const useCandidates = (filters: CandidateFilters = {}) => {
  const [isInitializing, setIsInitializing] = useState(true)

  const queryKey = ['candidates', filters]

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    status,
    refetch,
  } = useInfiniteQuery<ApiResponse>({
    queryKey,
    queryFn: async ({ pageParam }) => {
      setIsInitializing(false)

      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session?.access_token) {
        throw new Error('No access token')
      }

      const params = new URLSearchParams()

      if (filters.search) params.append('search', filters.search)
      if (filters.status) params.append('status', filters.status)
      if (filters.position) params.append('position', filters.position)
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom)
      if (filters.dateTo) params.append('dateTo', filters.dateTo)
      if (filters.sortBy) params.append('sortBy', filters.sortBy)
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder)
      if (filters.pageSize)
        params.append('pageSize', filters.pageSize.toString())

      if (typeof pageParam === 'string') {
        params.append('cursor', pageParam)
      }

      const response = await fetch(
        `${API_URL}/functions/v1/get-candidates?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            Apikey: API_KEY,
          },
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch candidates')
      }

      return response.json()
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasMore ? lastPage.pagination.cursor : undefined,
  })

  // Flatten all pages into single array
  const allCandidates = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) ?? []
  }, [data])

  // Get pagination info from last page
  const paginationInfo = useMemo(() => {
    return (
      data?.pages[data.pages.length - 1]?.pagination ?? {
        cursor: null,
        hasMore: false,
        pageSize: 10,
        total: 0,
      }
    )
  }, [data])

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  const reset = useCallback(() => {
    refetch()
  }, [refetch])

  return {
    candidates: allCandidates,
    isLoading: isInitializing || status === 'pending',
    isError: status === 'error',
    error,
    isFetching,
    isFetchingNextPage,
    hasNextPage: hasNextPage ?? false,
    loadMore,
    reset,
    pagination: paginationInfo,
    pageCount: data?.pages.length ?? 0,
  }
}
