import { Clock, CircleCheckBig, Wrench, XCircle } from 'lucide-react'
import type { ReportStatus } from '../lib/supabase'

const CONFIG: Record<ReportStatus, { label: string; className: string; icon: typeof Clock }> = {
  pending: {
    label: 'รอตรวจสอบ',
    className: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    icon: Clock,
  },
  acknowledged: {
    label: 'รับเรื่องแล้ว กำลังดำเนินการ',
    className: 'bg-brand-50 text-brand-700 ring-brand-600/20',
    icon: Wrench,
  },
  fixed: {
    label: 'แก้ไขแล้ว',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    icon: CircleCheckBig,
  },
  rejected: {
    label: 'ปัดตก',
    className: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    icon: XCircle,
  },
}

export default function StatusBadge({ status }: { status: ReportStatus }) {
  const { label, className, icon: Icon } = CONFIG[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${className}`}
    >
      <Icon size={14} strokeWidth={2.5} />
      {label}
    </span>
  )
}
