import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(url && anonKey)

// Falls back to a harmless placeholder so the app can still render (with mock
// data) before real Supabase credentials are added to .env.
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key',
)

export type ReportStatus = 'pending' | 'acknowledged' | 'fixed' | 'rejected'

export interface Report {
  id: string
  created_at: string
  location: string
  category: string
  description: string
  reporter_name: string | null
  reporter_contact: string | null
  image_url: string | null
  status: ReportStatus
  admin_note: string | null
  acknowledged_at: string | null
  resolved_at: string | null
}

export type PublicReport = Omit<Report, 'reporter_name' | 'reporter_contact'>
