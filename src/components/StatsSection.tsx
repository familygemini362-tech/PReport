import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CircleCheckBig, Clock, ListChecks, XCircle } from 'lucide-react'
import type { PublicReport } from '../lib/supabase'
import { countByCategory, countByStatus, weeklyTrend } from '../lib/stats'

const SUMMARY_CARDS = [
  { key: 'total', label: 'แจ้งเข้ามาทั้งหมด', icon: ListChecks, className: 'bg-slate-800 text-white' },
  { key: 'pending', label: 'รอตรวจสอบ', icon: Clock, className: 'bg-amber-50 text-amber-700' },
  { key: 'fixed', label: 'แก้ไขแล้ว', icon: CircleCheckBig, className: 'bg-emerald-50 text-emerald-700' },
  { key: 'rejected', label: 'ปัดตก', icon: XCircle, className: 'bg-slate-100 text-slate-600' },
] as const

export default function StatsSection({ reports, loading }: { reports: PublicReport[]; loading: boolean }) {
  const counts = countByStatus(reports)
  const byCategory = countByCategory(reports)
  const trend = weeklyTrend(reports)

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">สถิติการแจ้งปัญหา</h2>
        <p className="mt-1 text-sm text-slate-500">ข้อมูลแบบเปิดเผย โปร่งใส อัปเดตตามการดำเนินงานจริง</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SUMMARY_CARDS.map(({ key, label, icon: Icon, className }) => (
          <div key={key} className={`rounded-2xl p-4 shadow-sm ${className}`}>
            <Icon size={20} strokeWidth={1.8} />
            <p className="mt-3 text-2xl font-bold">{loading ? '–' : counts[key]}</p>
            <p className="text-xs opacity-80">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h3 className="mb-4 text-sm font-semibold text-slate-700">แจ้งเข้า vs แก้ไขแล้ว (รายสัปดาห์)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend} margin={{ left: -20, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
              <Line type="monotone" dataKey="reported" name="แจ้งเข้า" stroke="#2f78fb" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="fixed" name="แก้ไขแล้ว" stroke="#10b981" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h3 className="mb-4 text-sm font-semibold text-slate-700">แยกตามหมวดหมู่ปัญหา</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byCategory} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
              <YAxis dataKey="category" type="category" tick={{ fontSize: 11 }} stroke="#94a3b8" width={110} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
              <Bar dataKey="count" name="จำนวน" fill="#2f78fb" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  )
}
