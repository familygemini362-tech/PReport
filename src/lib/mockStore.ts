import type { Report } from './supabase'
import { MOCK_REPORTS } from './mockData'

// Lightweight localStorage-backed store used only in demo mode (no Supabase
// credentials set yet), so the UI is fully clickable before the backend is wired up.
const KEY = 'classroom-report-demo-store-v1'

function load(): Report[] {
  const raw = localStorage.getItem(KEY)
  if (!raw) {
    localStorage.setItem(KEY, JSON.stringify(MOCK_REPORTS))
    return MOCK_REPORTS
  }
  try {
    return JSON.parse(raw) as Report[]
  } catch {
    return MOCK_REPORTS
  }
}

function save(reports: Report[]) {
  localStorage.setItem(KEY, JSON.stringify(reports))
}

export function getAll(): Report[] {
  return [...load()].sort((a, b) => b.created_at.localeCompare(a.created_at))
}

export function insert(input: {
  location: string
  category: string
  description: string
  reporter_name: string | null
  reporter_contact: string | null
  image_url: string | null
}): Report {
  const report: Report = {
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    status: 'pending',
    admin_note: null,
    acknowledged_at: null,
    resolved_at: null,
    ...input,
  }
  const all = load()
  all.unshift(report)
  save(all)
  return report
}

export function update(id: string, patch: Partial<Report>): void {
  const all = load()
  const idx = all.findIndex((r) => r.id === id)
  if (idx === -1) return
  all[idx] = { ...all[idx], ...patch }
  save(all)
}

export function remove(id: string): void {
  save(load().filter((r) => r.id !== id))
}

export function removeBefore(cutoffIso: string): number {
  const all = load()
  const kept = all.filter((r) => r.created_at >= cutoffIso)
  save(kept)
  return all.length - kept.length
}
