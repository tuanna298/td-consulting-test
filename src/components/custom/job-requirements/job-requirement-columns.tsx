import type { ColumnDef } from '@tanstack/react-table'

import JobRequirementActionRow from '@/components/custom/job-requirements/job-requirement-action-row'
import { Badge } from '@/components/ui/badge'
import type { JobRequirement } from '@/types'

export const columns: ColumnDef<JobRequirement>[] = [
  {
    accessorKey: 'position_name',
    header: 'Position Name',
    cell: ({ row }) => row.original.position_name,
    size: 180,
  },
  {
    accessorKey: 'required_skills',
    header: 'Required Skills',
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        {row.original.required_skills.map((skill: string) => (
          <Badge
            key={skill}
            variant="outline"
            className="text-muted-foreground px-1.5 py-0.5 text-xs"
          >
            {skill}
          </Badge>
        ))}
      </div>
    ),
    size: 250,
  },
  {
    accessorKey: 'description',
    header: 'Description',
    cell: ({ row }) => (
      <div className="truncate max-w-[300px]" title={row.original.description}>
        {row.original.description || '-'}
      </div>
    ),
    size: 300,
  },
  {
    id: 'actions',
    header: () => <div className="text-center">Action</div>,
    cell: ({ row }) => (
      <JobRequirementActionRow
        jobRequirementId={row.original.id}
        positionName={row.original.position_name}
      />
    ),
    size: 120,
  },
]
