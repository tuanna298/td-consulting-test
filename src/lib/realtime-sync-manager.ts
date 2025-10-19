import { supabase } from '@/lib/supabase-client'
import { queryClient } from '@/main'

const tableQueryMap: Record<string, Array<string | readonly unknown[]>> = {
  candidates: [['candidates'], ['candidates', 'candidate-analytics']],
  'job-requirements': [['job-requirements']],
}

export const initRealtimeSync = () => {
  console.debug('[RealtimeSync] Initializing...')

  const channel = supabase.channel('global-realtime-sync', {
    config: { broadcast: { self: false } },
  })

  channel
    .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
      const { table, eventType } = payload
      console.debug(`[RealtimeSync] ${table} changed (${eventType})`)

      const relatedQueries = tableQueryMap[table]
      if (relatedQueries?.length) {
        relatedQueries.forEach((key) => {
          console.debug(`[RealtimeSync] Invalidating query:`, key)
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          queryClient.invalidateQueries({ queryKey: key as any })
        })
      }
    })
    .subscribe((status) => {
      console.debug('[RealtimeSync] status:', status)
    })
}
