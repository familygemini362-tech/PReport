import { supabase, isSupabaseConfigured, type Report, type PublicReport, type ReportStatus } from './supabase'
import * as mockStore from './mockStore'

export interface NewReportInput {
  location: string
  category: string
  description: string
  reporter_name: string | null
  reporter_contact: string | null
  imageFile: File | null
}

async function uploadImage(file: File): Promise<string | null> {
  if (!isSupabaseConfigured) return null
  const ext = file.name.split('.').pop() ?? 'jpg'
  const path = `${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('report-images').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (error) throw error
  const { data } = supabase.storage.from('report-images').getPublicUrl(path)
  return data.publicUrl
}

export async function submitReport(input: NewReportInput): Promise<void> {
  const image_url = input.imageFile ? await uploadImage(input.imageFile) : null

  const payload = {
    location: input.location,
    category: input.category,
    description: input.description,
    reporter_name: input.reporter_name,
    reporter_contact: input.reporter_contact,
    image_url,
  }

  if (!isSupabaseConfigured) {
    mockStore.insert(payload)
    return
  }

  const { error } = await supabase.from('reports').insert(payload)
  if (error) throw error
}

export async function fetchPublicReports(): Promise<PublicReport[]> {
  if (!isSupabaseConfigured) {
    return mockStore.getAll()
  }
  const { data, error } = await supabase
    .from('public_reports')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data as PublicReport[]) ?? []
}

export async function fetchAdminReports(): Promise<Report[]> {
  if (!isSupabaseConfigured) {
    return mockStore.getAll()
  }
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data as Report[]) ?? []
}

async function setStatus(id: string, patch: Partial<Report>): Promise<void> {
  if (!isSupabaseConfigured) {
    mockStore.update(id, patch)
    return
  }
  const { error } = await supabase.from('reports').update(patch).eq('id', id)
  if (error) throw error
}

export function acknowledgeReport(id: string): Promise<void> {
  return setStatus(id, { status: 'acknowledged' as ReportStatus, acknowledged_at: new Date().toISOString() })
}

export function markFixed(id: string, note: string | null): Promise<void> {
  return setStatus(id, { status: 'fixed' as ReportStatus, admin_note: note, resolved_at: new Date().toISOString() })
}

export function rejectReport(id: string, note: string): Promise<void> {
  return setStatus(id, { status: 'rejected' as ReportStatus, admin_note: note, resolved_at: new Date().toISOString() })
}

export async function deleteReport(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    mockStore.remove(id)
    return
  }
  const { error } = await supabase.from('reports').delete().eq('id', id)
  if (error) throw error
}

// Deletes all reports created more than `days` ago. Returns how many were removed.
export async function deleteReportsOlderThan(days: number): Promise<number> {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)
  const cutoffIso = cutoff.toISOString()

  if (!isSupabaseConfigured) {
    return mockStore.removeBefore(cutoffIso)
  }

  const { data, error } = await supabase.from('reports').delete().lt('created_at', cutoffIso).select('id')
  if (error) throw error
  return data?.length ?? 0
}
