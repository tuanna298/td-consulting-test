import { IconUsers } from '@tabler/icons-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useRecommendations } from '@/hooks/candidates/useRecommendations'

type JobRequirementActionRowProps = {
  jobRequirementId: string
  positionName: string
}

const JobRequirementActionRow = ({
  jobRequirementId,
  positionName,
}: JobRequirementActionRowProps) => {
  const [open, setOpen] = useState(false)

  const { data, isLoading, isError, error, refetch } = useRecommendations(
    jobRequirementId,
    open
  )

  return (
    <div className="flex justify-center">
      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value)
          if (value) refetch()
        }}
      >
        <DialogTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            className="flex items-center gap-1"
          >
            <IconUsers className="size-4" />
            View Recommendations
          </Button>
        </DialogTrigger>

        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Recommended Candidates for <b>{positionName}</b>
            </DialogTitle>
          </DialogHeader>

          {isLoading && (
            <div className="space-y-2">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-5 w-3/5" />
            </div>
          )}

          {isError && (
            <p className="text-sm text-red-500">
              {error instanceof Error ? error.message : 'Failed to load data'}
            </p>
          )}

          {data && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Total Candidates: {data.totalCandidates}
              </p>

              {data.recommendations.length > 0 ? (
                <ul className="space-y-3">
                  {data.recommendations.map((candidate) => (
                    <li
                      key={candidate.id}
                      className="rounded-lg border p-3 shadow-sm"
                    >
                      <div className="font-medium">{candidate.full_name}</div>
                      <div className="text-sm text-muted-foreground">
                        {candidate.applied_position}
                      </div>
                      <div className="mt-1 text-xs">
                        <span className="font-semibold">Matching Score:</span>{' '}
                        {candidate.matching_score.toFixed(1)}%
                      </div>

                      <div className="mt-1 text-xs">
                        <span className="font-semibold">Matched:</span>{' '}
                        {candidate.matchedSkills.join(', ') || 'None'}
                      </div>
                      <div className="text-xs">
                        <span className="font-semibold">Missing:</span>{' '}
                        {candidate.missingSkills.join(', ') || 'None'}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No recommendations found.
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default JobRequirementActionRow
