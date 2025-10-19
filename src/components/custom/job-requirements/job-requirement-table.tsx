import { IconRotateClockwise, IconSearch } from '@tabler/icons-react'
import debounce from 'lodash.debounce'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { columns } from '@/components/custom/job-requirements/job-requirement-columns'
import { JobRequirementDialog } from '@/components/custom/job-requirements/job-requirement-dialog'
import { DataTable } from '@/components/custom/shared/data-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  useJobRequirements,
  type JobFilters,
} from '@/hooks/jobRequirements/useJobRequirements'

export function JobRequirementTable() {
  const [searchInput, setSearchInput] = useState('')
  const [searchKey, setSearchKey] = useState('')
  const [sortBy, setSortBy] = useState<'position_name'>('position_name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [pageSize, setPageSize] = useState(10)

  const filters: JobFilters = useMemo(() => {
    return {
      search: searchKey || undefined,
      sortBy,
      sortOrder,
      pageSize,
    }
  }, [searchKey, sortBy, sortOrder, pageSize])

  const {
    jobs,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
    pagination,
    reset,
  } = useJobRequirements(filters)

  const handleReset = useCallback(() => {
    setSearchInput('')
    setSearchKey('')
    setSortBy('position_name')
    setSortOrder('asc')
    setPageSize(10)
    reset()
  }, [reset])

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
                placeholder="Search by position or skill..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value)
                  debouncedSetSearchKey(e.target.value)
                }}
                className="pl-8"
              />
            </div>

            {/* Page Size */}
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

          <JobRequirementDialog />
        </div>

        {/* Filter Summary */}
        {searchKey && (
          <div className="text-sm text-muted-foreground">
            Showing{' '}
            <span className="font-semibold text-foreground">{jobs.length}</span>{' '}
            of{' '}
            <span className="font-semibold text-foreground">
              {pagination.total}
            </span>{' '}
            Job Requirements
          </div>
        )}
      </div>

      {/* Data Table */}
      <DataTable
        data={jobs}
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
