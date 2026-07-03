import { MapPin } from 'lucide-react'
import type { PublicReport } from '../lib/supabase'
import { categoryLabel } from '../lib/categories'
import StatusBadge from './StatusBadge'

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 60) return `${Math.max(mins, 1)} นาทีที่แล้ว`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} วันที่แล้ว`
  return new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function ReportsFeed({ reports, loading }: { reports: PublicReport[]; loading: boolean }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">รายการแจ้งล่าสุด</h2>
        <p className="mt-1 text-sm text-slate-500">ติดตามความคืบหน้าของปัญหาที่มีผู้แจ้งเข้ามา</p>
      </div>

      {loading && <p className="text-sm text-slate-400">กำลังโหลด...</p>}
      {!loading && reports.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
          ยังไม่มีรายงานปัญหา
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {reports.slice(0, 8).map((r) => (
          <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <MapPin size={14} className="text-brand-500" />
                {r.location}
              </div>
              <StatusBadge status={r.status} />
            </div>
            <p className="mt-2 text-xs font-medium uppercase tracking-wide text-brand-600">{categoryLabel(r.category)}</p>
            <p className="mt-1 line-clamp-2 text-sm text-slate-600">{r.description}</p>
            {r.admin_note && (r.status === 'fixed' || r.status === 'rejected') && (
              <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-500">
                <span className="font-medium text-slate-600">หมายเหตุ: </span>
                {r.admin_note}
              </p>
            )}
            <p className="mt-2 text-[11px] text-slate-400">{timeAgo(r.created_at)}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
