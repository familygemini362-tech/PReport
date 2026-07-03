import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [demoMode, setDemoMode] = useState(() => sessionStorage.getItem('demo-admin') === '1')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  function enterDemoMode() {
    sessionStorage.setItem('demo-admin', '1')
    setDemoMode(true)
  }

  async function signOut() {
    sessionStorage.removeItem('demo-admin')
    setDemoMode(false)
    if (isSupabaseConfigured) await supabase.auth.signOut()
  }

  const isAuthed = isSupabaseConfigured ? Boolean(session) : demoMode

  return { isAuthed, loading, enterDemoMode, signOut }
}
