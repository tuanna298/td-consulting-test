import { createClient } from '@supabase/supabase-js'

import { useAuthStore } from '@/stores/useAuthStore'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  db: {
    schema: 'public',
  },
  auth: {
    persistSession: true,
  },
})

export const initAuthListener = () => {
  const { setUser, clear } = useAuthStore.getState()

  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session?.user) setUser(session.user)
    else clear()
  })

  supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) setUser(session.user)
    else clear()
  })
}
