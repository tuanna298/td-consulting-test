import z from 'zod'

export const NODE_ENV = import.meta.env.NODE_ENV
export const APP_NAME = import.meta.env.VITE_APP_NAME
export const API_URL = import.meta.env.VITE_SUPABASE_URL
export const API_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const ROUTE_PATHS = {
  ROOT: '/',
  SIGN_IN: '/sign-in',
  SIGN_UP: '/sign-up',
  FORGOT_PASSWORD: '/forgot-password',
  CANDIDATES: '/candidates',
  JOB_REQUIREMENTS: '/job-requirements',
}

export const TECH_SKILLS = [
  { id: 'react', label: 'React' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'nextjs', label: 'Next.js' },
  { id: 'vuejs', label: 'Vue.js' },
  { id: 'angular', label: 'Angular' },
  { id: 'svelte', label: 'Svelte' },
  { id: 'nodejs', label: 'Node.js' },
  { id: 'python', label: 'Python' },
  { id: 'ruby', label: 'Ruby' },
  { id: 'java', label: 'Java' },
  { id: 'csharp', label: 'C#' },
  { id: 'php', label: 'PHP' },
  { id: 'go', label: 'Go' },
]

export const CANDIDATE_STATUSES = {
  NEW: 'New',
  INTERVIEWING: 'Interviewing',
  REVIEWING: 'Reviewing',
  DONE: 'Done',
  REJECTED: 'Rejected',
} as const

export const candidateSchema = z.object({
  id: z.string(),
  full_name: z.string(),
  applied_position: z.string(),
  skills: z.array(z.string()),
  status: z.string(),
  resume_url: z.string(),
  created_at: z.string().optional(),
})

export const jobRequirementSchema = z.object({
  id: z.string(),
  position_name: z.string(),
  required_skills: z.array(z.string()),
  description: z.string().optional(),
})
