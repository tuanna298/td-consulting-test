import { IconLoader } from '@tabler/icons-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAnalizeCandidates } from '@/hooks/candidates/useAnalizeCandidates'

const AnalyticsOverview = () => {
  const { data, isLoading, isError } = useAnalizeCandidates()

  if (isLoading) {
    return (
      <div className="my-2 flex items-center justify-center py-6 text-muted-foreground">
        <IconLoader className="size-4 animate-spin mr-2" />
        Loading analytics...
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="my-2 flex items-center justify-center py-6 text-destructive">
        Failed to load analytics
      </div>
    )
  }

  return (
    <div className="my-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-4 lg:px-6">
      <Card className="border border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Candidates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{data.totalCandidates}</p>
        </CardContent>
      </Card>

      <Card className="border border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            New in last 7 days
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-green-600">
            {data.newCandidatesLast7Days}
          </p>
        </CardContent>
      </Card>

      <Card className="border border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Top Positions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {data.topPositions.length ? (
            data.topPositions.slice(0, 3).map((p) => (
              <div
                key={p.position}
                className="flex justify-between text-sm text-muted-foreground"
              >
                <span>{p.position}</span>
                <span className="font-medium text-foreground">{p.count}</span>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No data</p>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Status Ratios
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {Object.entries(data.statusRatios).map(([status, s]) => (
            <div
              key={status}
              className="flex justify-between text-sm text-muted-foreground"
            >
              <span>{status}</span>
              <span className="font-medium text-foreground">
                {s.count} ({s.percentage}%)
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export default AnalyticsOverview
