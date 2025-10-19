import { IconStatusChange } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { useChangeCandidateStatus } from '@/hooks/candidates/useChangeCandidateStatus'

type CandidateActionRowProps = {
  candidateId: string
}

const CandidateActionRow = ({ candidateId }: CandidateActionRowProps) => {
  const { mutate: changeStatus, isPending } = useChangeCandidateStatus()

  return (
    <div className="flex justify-center">
      <Button
        size="sm"
        variant="outline"
        className="flex items-center gap-1"
        onClick={() => changeStatus(candidateId)}
      >
        <IconStatusChange className="size-4" />
        {isPending ? 'Updating...' : 'Change Status'}
      </Button>
    </div>
  )
}

export default CandidateActionRow
