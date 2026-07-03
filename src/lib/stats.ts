import type { PublicReport, ReportStatus } from './supabase'
import { categoryLabel } from './categories'

export interface StatusCounts {
  pending: number
  acknowledged: number
  fixed: number
  rejected: number
  total: number
}

export function countByStatus(reports: { status: ReportStatus }[]): StatusCounts {
  const counts: StatusCounts = { pending: 0, acknowledged: 0, fixed: 0, rejected: 0, total: reports.length }
  for (const r of reports) counts[r.status]++
  return counts
}

export function countByCategory(reports: PublicReport[]) {
  const map = new Map<string, number>()
  for (const r of reports) map.set(r.category, (map.get(r.category) ?? 0) + 1)
  return [...map.entries()]
    .map(([category, count]) => ({ category: categoryLabel(category), count }))
    .sort((a, b) => b.count - a.count)
}

// Reports submitted per week vs. reports resolved (fixed) per week, over the last N weeks.
export function weeklyTrend(reports: PublicReport[], weeks = 8) {
  const now = new Date()
  const buckets: { label: string; start: Date; end: Date; reported: number; fixed: number }[] = []

  for (let i = weeks - 1; i >= 0; i--) {
    const end = new Date(now)
    end.setDate(now.getDate() - i * 7)
    const start = new Date(end)
    start.setDate(end.getDate() - 7)
    buckets.push({
      label: `${start.getDate()}/${start.getMonth() + 1}`,
      start,
      end,
      reported: 0,
      fixed: 0,
    })
  }

  for (const r of reports) {
    const created = new Date(r.created_at)
    const bucket = buckets.find((b) => created >= b.start && created < b.end)
    if (bucket) bucket.reported++

    if (r.status === 'fixed' && r.resolved_at) {
      const resolved = new Date(r.resolved_at)
      const fixedBucket = buckets.find((b) => resolved >= b.start && resolved < b.end)
      if (fixedBucket) fixedBucket.fixed++
    }
  }

  return buckets.map(({ label, reported, fixed }) => ({ label, reported, fixed }))
}
