import { zodResolver } from '@hookform/resolvers/zod'
import { IconPlus } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { CheckIcon, PlusIcon } from 'lucide-react'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { CANDIDATE_STATUSES, TECH_SKILLS } from '@/common/constant'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tags,
  TagsContent,
  TagsEmpty,
  TagsGroup,
  TagsInput,
  TagsItem,
  TagsList,
  TagsTrigger,
  TagsValue,
} from '@/components/ui/shadcn-io/tags'
import { useAddCandidate } from '@/hooks/candidates/useAddCandidate'
import { supabase } from '@/lib/supabase-client'

const formSchema = z.object({
  full_name: z.string().min(1, 'Full name is required'),
  job_requirement_id: z.string().min(1, 'Job requirement is required'),
  skills: z.array(z.string()).optional(),
  resume: z
    .any()
    .refine((files) => files?.length === 1, 'Resume file is required'),
  status: z.string().optional(),
})

type CandidateFormData = z.infer<typeof formSchema>

export function CandidateDialog() {
  const [open, setOpen] = React.useState(false)
  const addCandidateMutation = useAddCandidate()

  const { data: jobRequirements, isLoading } = useQuery({
    queryKey: ['job-requirements'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('job_requirements')
        .select('id, position_name')
      if (error) throw error
      return data || []
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CandidateFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: '',
      status: CANDIDATE_STATUSES.NEW,
      resume: undefined,
      job_requirement_id: '',
      skills: [],
    },
  })

  const skills = watch('skills')

  const [tags, setTags] =
    React.useState<{ id: string; label: string }[]>(TECH_SKILLS)
  const [newTag, setNewTag] = React.useState('')

  const handleSelect = (value: string) => {
    const currentSkills = watch('skills') || []
    if (currentSkills.includes(value)) {
      setValue(
        'skills',
        currentSkills.filter((v) => v !== value)
      )
    } else {
      setValue('skills', [...currentSkills, value])
    }
  }

  const handleRemove = (value: string) => {
    const currentSkills = watch('skills') || []
    setValue(
      'skills',
      currentSkills.filter((v) => v !== value)
    )
  }

  const handleCreateTag = () => {
    if (!newTag.trim()) return
    setTags((prev) => [
      ...prev,
      {
        id: newTag,
        label: newTag,
      },
    ])
    setValue('skills', [...(watch('skills') || []), newTag])
    setNewTag('')
  }

  const onSubmit = async (data: CandidateFormData) => {
    try {
      await addCandidateMutation.mutateAsync({
        full_name: data.full_name,
        resume: data.resume[0],
        status: data.status,
        job_requirement_id: data.job_requirement_id,
        skills: data.skills ?? [],
      })
      reset()
      setOpen(false)
    } catch (error) {
      console.error('Add candidate failed:', error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <IconPlus className="mr-2" />
          Add new candidate
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Add new candidate</DialogTitle>
          <DialogDescription>
            Fill in the details below to create a new candidate record.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-2">
          {/* Full Name */}
          <div className="grid gap-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input
              id="full_name"
              placeholder="John Doe"
              {...register('full_name')}
            />
            {errors.full_name && (
              <p className="text-sm text-red-500">{errors.full_name.message}</p>
            )}
          </div>

          {/* Applied Position */}
          <div className="grid gap-2">
            <Label>Applied Position</Label>
            <Select
              onValueChange={(value) => setValue('job_requirement_id', value)}
              defaultValue=""
            >
              <SelectTrigger className="w-full">
                <SelectValue
                  placeholder={
                    isLoading ? 'Loading positions...' : 'Select position'
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {jobRequirements?.map((job) => (
                  <SelectItem key={job.id} value={job.id}>
                    {job.position_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.job_requirement_id && (
              <p className="text-sm text-red-500">
                {errors.job_requirement_id.message}
              </p>
            )}
          </div>

          {/* Resume + Status */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 grid gap-2">
              <Label htmlFor="resume">Resume</Label>
              <Input
                type="file"
                id="resume"
                placeholder="Upload resume"
                {...register('resume')}
              />
              {typeof errors.resume?.message === 'string' && (
                <p className="text-sm text-red-500">{errors.resume.message}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label>Status</Label>
              <Select
                onValueChange={(value) =>
                  setValue('status', value as CandidateFormData['status'])
                }
                defaultValue={CANDIDATE_STATUSES.NEW}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(CANDIDATE_STATUSES).map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Skills */}
          <div className="grid gap-2">
            <Label>Skills</Label>
            <Tags className="w-full">
              <TagsTrigger>
                {(skills || []).map((tag) => (
                  <TagsValue key={tag} onRemove={() => handleRemove(tag)}>
                    {tags.find((t) => t.id === tag)?.label || tag}
                  </TagsValue>
                ))}
              </TagsTrigger>
              <TagsContent>
                <TagsInput
                  onValueChange={setNewTag}
                  placeholder="Search or create tag..."
                  value={newTag}
                />
                <TagsList>
                  <TagsEmpty>
                    <button
                      className="mx-auto flex cursor-pointer items-center gap-2"
                      onClick={handleCreateTag}
                      type="button"
                    >
                      <PlusIcon className="text-muted-foreground" size={14} />
                      Create new tag: {newTag}
                    </button>
                  </TagsEmpty>
                  <TagsGroup>
                    {tags.map((tag) => (
                      <TagsItem
                        key={tag.id}
                        onSelect={handleSelect}
                        value={tag.id}
                      >
                        {tag.label}
                        {skills?.includes(tag.id) && (
                          <CheckIcon
                            className="text-muted-foreground"
                            size={14}
                          />
                        )}
                      </TagsItem>
                    ))}
                  </TagsGroup>
                </TagsList>
              </TagsContent>
            </Tags>
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={addCandidateMutation.isPending}
              className="w-full"
            >
              {addCandidateMutation.isPending ? 'Adding...' : 'Add Candidate'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
