import { zodResolver } from '@hookform/resolvers/zod'
import { IconPlus } from '@tabler/icons-react'
import { CheckIcon, PlusIcon } from 'lucide-react'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { TECH_SKILLS } from '@/common/constant'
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
import { useAddJobRequirement } from '@/hooks/jobRequirements/useAddJobRequirement'

const formSchema = z.object({
  position_name: z.string().min(1, 'Position name is required'),
  required_skills: z.array(z.string()).min(1, 'At least one skill is required'),
  description: z.string().optional(),
})

type JobRequirementFormData = z.infer<typeof formSchema>

export function JobRequirementDialog() {
  const [open, setOpen] = React.useState(false)
  const addJobRequirement = useAddJobRequirement()

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<JobRequirementFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      position_name: '',
      required_skills: [],
      description: '',
    },
  })

  const skills = watch('required_skills') || []
  const [tags, setTags] =
    React.useState<{ id: string; label: string }[]>(TECH_SKILLS)
  const [newTag, setNewTag] = React.useState('')

  const handleSelect = (value: string) => {
    if (skills.includes(value)) {
      setValue(
        'required_skills',
        skills.filter((v) => v !== value)
      )
    } else {
      setValue('required_skills', [...skills, value])
    }
  }

  const handleRemove = (value: string) => {
    setValue(
      'required_skills',
      skills.filter((v) => v !== value)
    )
  }

  const handleCreateTag = () => {
    if (!newTag.trim()) return
    const tag = { id: newTag, label: newTag }
    setTags((prev) => [...prev, tag])
    setValue('required_skills', [...skills, newTag])
    setNewTag('')
  }

  const onSubmit = async (data: JobRequirementFormData) => {
    try {
      await addJobRequirement.mutateAsync(data)
      reset()
      setOpen(false)
    } catch (err) {
      console.error('Add job requirement failed:', err)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <IconPlus className="mr-2" />
          Add new job requirement
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Add new job requirement</DialogTitle>
          <DialogDescription>
            Enter position details and required skills below.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-2">
          {/* Position Name */}
          <div className="grid gap-2">
            <Label htmlFor="position_name">Position Name</Label>
            <Input
              id="position_name"
              placeholder="e.g. Frontend Developer"
              {...register('position_name')}
            />
            {errors.position_name && (
              <p className="text-sm text-red-500">
                {errors.position_name.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="Optional description..."
              {...register('description')}
            />
          </div>

          {/* Required Skills */}
          <div className="grid gap-2">
            <Label>Required Skills</Label>
            <Tags className="w-full">
              <TagsTrigger>
                {skills.map((tag) => (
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
                        {skills.includes(tag.id) && (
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
            {errors.required_skills && (
              <p className="text-sm text-red-500">
                {errors.required_skills.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={addJobRequirement.isPending}
              className="w-full"
            >
              {addJobRequirement.isPending
                ? 'Adding...'
                : 'Add Job Requirement'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
