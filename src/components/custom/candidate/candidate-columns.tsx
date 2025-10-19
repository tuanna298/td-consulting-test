import { IconCircleCheckFilled, IconLoader } from '@tabler/icons-react'
import type { ColumnDef } from '@tanstack/react-table'

import CandidateActionRow from '@/components/custom/candidate/candidate-action-row'
import { Badge } from '@/components/ui/badge'
import type { Candidate } from '@/types'

export const columns: ColumnDef<Candidate>[] = [
  {
    accessorKey: 'full_name',
    header: 'Full Name',
    cell: ({ row }) => row.original.full_name,
    size: 150,
  },
  {
    accessorKey: 'applied_position',
    header: 'Applied Position',
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className="text-muted-foreground flex items-center gap-1 px-1.5 w-fit"
      >
        {row.original.applied_position}
      </Badge>
    ),
    size: 150,
  },
  {
    accessorKey: 'skills',
    header: 'Skills',
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        {(row.original.skills || []).map((skill) => (
          <Badge
            key={skill}
            variant="secondary"
            className="text-muted-foreground px-1.5"
          >
            {skill}
          </Badge>
        ))}
      </div>
    ),
    size: 200,
  },
  {
    accessorKey: 'resume_url',
    header: 'Resume',
    cell: ({ row }) => (
      <a
        href={row.original.resume_url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-500 hover:underline"
      >
        View Resume
      </a>
    ),
    size: 100,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className="text-muted-foreground flex items-center gap-1 px-1.5 w-fit"
      >
        {row.original.status === 'Done' ? (
          <IconCircleCheckFilled className="fill-green-500 dark:fill-green-400 size-4" />
        ) : (
          <IconLoader className="size-4 animate-spin" />
        )}
        {row.original.status}
      </Badge>
    ),
    size: 120,
  },
  {
    accessorKey: 'created_at',
    header: 'Applied Date',
    cell: ({ row }) =>
      new Date(row.original.created_at || '').toLocaleDateString('vi-VN'),
    size: 130,
  },
  {
    id: 'actions',
    header: () => <div className="text-center">Action</div>,
    cell: ({ row }) => <CandidateActionRow candidateId={row.original.id} />,
    size: 140,
  },
]
