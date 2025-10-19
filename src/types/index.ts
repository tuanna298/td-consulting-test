import type z from 'zod'

import type { candidateSchema, jobRequirementSchema } from '@/common/constant'

export type Candidate = z.infer<typeof candidateSchema>
export type JobRequirement = z.infer<typeof jobRequirementSchema>
