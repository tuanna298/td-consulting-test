import { IconRotateClockwise, IconSearch } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import debounce from 'lodash.debounce'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { CANDIDATE_STATUSES } from '@/common/constant'
import { columns } from '@/components/custom/candidate/candidate-columns'
import { CandidateDialog } from '@/components/custom/candidate/candidate-dialog'
import { DataTable } from '@/components/custom/shared/data-table'
import { Button } from '@/components/ui/button'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  useCandidates,
  type CandidateFilters,
} from '@/hooks/candidates/useCandidates'
import { supabase } from '@/lib/supabase-client'

export function CandidateTable() {
  const [searchInput, setSearchInput] = useState('')
  const [searchKey, setSearchKey] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [positionFilter, setPositionFilter] = useState<string>('all')
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>(() => {
    const today = new Date()
    return { from: today, to: today }
  })
  const [sortBy, setSortBy] = useState<'created_at' | 'full_name'>('created_at')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [pageSize, setPageSize] = useState(10)

  const filters: CandidateFilters = useMemo(() => {
    return {
      search: searchKey || undefined,
      status: statusFilter === 'all' ? undefined : statusFilter,
      position: positionFilter === 'all' ? undefined : positionFilter,
      dateFrom: dateRange.from
        ? dateRange.from.toISOString().split('T')[0]
        : undefined,
      dateTo: dateRange.to
        ? dateRange.to.toISOString().split('T')[0]
        : undefined,
      sortBy,
      sortOrder,
      pageSize,
    }
  }, [
    searchKey,
    statusFilter,
    positionFilter,
    dateRange,
    sortBy,
    sortOrder,
    pageSize,
  ])

  const {
    candidates,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
    pagination,
    reset,
  } = useCandidates(filters)

  const handleDateRangeChange = useCallback(
    (values: { range?: { from?: Date; to?: Date } }) => {
      setDateRange(values.range || {})
    },
    []
  )

  const handleReset = useCallback(() => {
    setSearchKey('')
    setStatusFilter('all')
    setPositionFilter('all')
    setDateRange({})
    setSortBy('created_at')
    setSortOrder('desc')
    reset()
  }, [reset])

  const { data: jobRequirements } = useQuery({
    queryKey: ['job_requirements'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('job_requirements')
        .select('id, position_name')
      if (error) throw error
      return data || []
    },
  })

  const debouncedSetSearchKey = useMemo(
    () => debounce((val: string) => setSearchKey(val), 400),
    []
  )

  useEffect(() => {
    return () => {
      reset()
    }
  }, [reset])

  return (
    <div className="w-full flex flex-col justify-start gap-6">
      {/* Filters Section */}
      <div className="flex flex-col gap-4 px-4 lg:px-6 pt-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 lg:flex-none lg:w-64">
              <IconSearch className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, position..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value)
                  debouncedSetSearchKey(e.target.value)
                }}
                className="pl-8"
              />
            </div>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {Object.values(CANDIDATE_STATUSES).map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Position Filter */}
            <Select value={positionFilter} onValueChange={setPositionFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Vị trí" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {jobRequirements?.map((job) => (
                  <SelectItem key={job.position_name} value={job.position_name}>
                    {job.position_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Date Range */}
            <DateRangePicker onUpdate={handleDateRangeChange} />

            {/* Reset Button */}
            <Button
              variant="outline"
              size="icon"
              onClick={handleReset}
              title="Reset filters"
            >
              <IconRotateClockwise className="size-4" />
            </Button>
          </div>

          <CandidateDialog />
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Sort:</span>
          <Select
            value={sortBy}
            onValueChange={(v: 'created_at' | 'full_name') => setSortBy(v)}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="created_at">Applied At</SelectItem>
              <SelectItem value="full_name">Name</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sortOrder}
            onValueChange={(v: 'asc' | 'desc') => setSortOrder(v)}
          >
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Latest</SelectItem>
              <SelectItem value="asc">Oldest</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={pageSize.toString()}
            onValueChange={(v) => setPageSize(parseInt(v))}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5 / page</SelectItem>
              <SelectItem value="10">10 / page</SelectItem>
              <SelectItem value="25">25 / page</SelectItem>
              <SelectItem value="50">50 / page</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filter Summary */}
        {(searchKey || statusFilter !== 'all' || dateRange.from) && (
          <div className="text-sm text-muted-foreground">
            Showing{' '}
            <span className="font-semibold text-foreground">
              {candidates.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-foreground">
              {pagination.total}
            </span>{' '}
            Candidates
          </div>
        )}
      </div>

      <DataTable
        data={candidates}
        columns={columns}
        isLoading={isLoading}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        loadMore={loadMore}
        total={pagination.total}
      />
    </div>
  )
}
