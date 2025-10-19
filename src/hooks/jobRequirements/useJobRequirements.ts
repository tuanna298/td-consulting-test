import { useInfiniteQuery } from '@tanstack/react-query'
import { useCallback, useMemo, useState } from 'react'

import { API_KEY, API_URL } from '@/common/constant'
import { supabase } from '@/lib/supabase-client'

export interface JobRequirement {
  id: string
  position_name: string
  required_skills: string[]
  description?: string
}

export interface JobFilters {
  search?: string
  skill?: string // filter by a specific skill
  sortBy?: 'position_name'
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
  data: JobRequirement[]
  pagination: PaginationInfo
}

export const useJobRequirements = (filters: JobFilters = {}) => {
  const [isInitializing, setIsInitializing] = useState(true)
  const queryKey = ['job-requirements', filters]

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
      if (!session?.access_token) throw new Error('No access token')

      const params = new URLSearchParams()
      if (filters.search) params.append('search', filters.search)
      if (filters.skill) params.append('skill', filters.skill)
      if (filters.sortBy) params.append('sortBy', filters.sortBy)
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder)
      if (filters.pageSize)
        params.append('pageSize', filters.pageSize.toString())
      if (typeof pageParam === 'string') params.append('cursor', pageParam)

      const res = await fetch(
        `${API_URL}/functions/v1/get-job-requirements?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            Apikey: API_KEY,
          },
        }
      )
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to fetch job requirements')
      }
      return res.json()
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasMore ? lastPage.pagination.cursor : undefined,
  })

  const allJobs = useMemo(
    () => data?.pages.flatMap((p) => p.data) ?? [],
    [data]
  )
  const paginationInfo = useMemo(
    () =>
      data?.pages[data.pages.length - 1]?.pagination ?? {
        cursor: null,
        hasMore: false,
        pageSize: 10,
        total: 0,
      },
    [data]
  )

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  const reset = useCallback(() => {
    refetch()
  }, [refetch])

  return {
    jobs: allJobs,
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
