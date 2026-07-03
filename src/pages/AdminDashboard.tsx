import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { CircleCheckBig, LoaderCircle, LogOut, MapPin, ShieldCheck, XCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { acknowledgeReport, fetchAdminReports, markFixed, rejectReport } from '../lib/reportsApi'
import { categoryLabel } from '../lib/categories'
import type { Report, ReportStatus } from '../lib/supabase'
import StatusBadge from '../components/StatusBadge'

const TABS: { id: ReportStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'pending', label: 'รอตรวจสอบ' },
  { id: 'acknowledged', label: 'กำลังดำเนินการ' },
  { id: 'fixed', label: 'แก้ไขแล้ว' },
  { id: 'rejected', label: 'ปัดตก' },
]

function AdminReportCard({ report, onChanged }: { report: Report; onChanged: () => void }) {
  const [busy, setBusy] = useState(false)
  const [noteMode, setNoteMode] = useState<'fixed' | 'rejected' | null>(null)
  const [note, setNote] = useState('')

  async function run(action: () => Promise<void>) {
    setBusy(true)
    try {
      await action()
      onChanged()
      setNoteMode(null)
      setNote('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
            <MapPin size={14} className="text-brand-500" />
            {report.location}
          </div>
          <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-brand-600">
            {categoryLabel(report.category)}
          </p>
        </div>
        <StatusBadge status={report.status} />
      </div>

      <p className="mt-2 text-sm text-slate-600">{report.description}</p>

      {(report.reporter_name || report.reporter_contact) && (
        <p className="mt-2 text-xs text-slate-400">
          ผู้แจ้ง: {report.reporter_name || 'ไม่ระบุชื่อ'}
          {report.reporter_contact ? ` · ติดต่อ: ${report.reporter_contact}` : ''}
        </p>
      )}

      {report.image_url && (
        <img src={report.image_url} alt="" className="mt-2 h-32 w-32 rounded-xl object-cover ring-1 ring-slate-200" />
      )}

      {report.admin_note && (
        <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-500">
          <span className="font-medium text-slate-600">หมายเหตุ: </span>
          {report.admin_note}
        </p>
      )}

      {noteMode && (
        <div className="mt-3 space-y-2">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder={noteMode === 'fixed' ? 'บันทึกวิธีแก้ไข (ถ้ามี)' : 'เหตุผลที่ปัดตก'}
            className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          />
          <div className="flex gap-2">
            <button
              disabled={busy || (noteMode === 'rejected' && !note.trim())}
              onClick={() =>
                run(() =>
                  noteMode === 'fixed' ? markFixed(report.id, note.trim() || null) : rejectReport(report.id, note.trim()),
                )
              }
              className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              ยืนยัน
            </button>
            <button
              onClick={() => {
                setNoteMode(null)
                setNote('')
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500"
            >
              ยกเลิก
            </button>
          </div>
        </div>
      )}

      {!noteMode && (
        <div className="mt-3 flex flex-wrap gap-2">
          {report.status === 'pending' && (
            <>
              <button
                disabled={busy}
                onClick={() => run(() => acknowledgeReport(report.id))}
                className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
              >
                {busy ? <LoaderCircle size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
                ยืนยันรับเรื่อง
              </button>
              <button
                disabled={busy}
                onClick={() => setNoteMode('rejected')}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:text-rose-600"
              >
                <XCircle size={14} />
                ปัดตก
              </button>
            </>
          )}
          {report.status === 'acknowledged' && (
            <>
              <button
                disabled={busy}
                onClick={() => setNoteMode('fixed')}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                <CircleCheckBig size={14} />
                แก้ไขแล้ว
              </button>
              <button
                disabled={busy}
                onClick={() => setNoteMode('rejected')}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:text-rose-600"
              >
                <XCircle size={14} />
                ปัดตก
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default function AdminDashboard() {
  const { isAuthed, loading: authLoading, signOut } = useAuth()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('pending')

  async function load() {
    setLoading(true)
    setReports(await fetchAdminReports())
    setLoading(false)
  }

  useEffect(() => {
    if (isAuthed) load()
  }, [isAuthed])

  const filtered = useMemo(
    () => (tab === 'all' ? reports : reports.filter((r) => r.status === tab)),
    [reports, tab],
  )

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: reports.length }
    for (const r of reports) c[r.status] = (c[r.status] ?? 0) + 1
    return c
  }, [reports])

  if (authLoading) return null
  if (!isAuthed) return <Navigate to="/admin/login" replace />

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <h1 className="text-base font-bold text-slate-800 sm:text-lg">แดชบอร์ดเจ้าหน้าที่</h1>
          <button
            onClick={signOut}
            className="flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:text-rose-600"
          >
            <LogOut size={14} />
            ออกจากระบบ
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                tab === t.id ? 'bg-slate-800 text-white' : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200'
              }`}
            >
              {t.label} {counts[t.id] ? `(${counts[t.id]})` : counts[t.id] === 0 ? '(0)' : ''}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-400">กำลังโหลด...</p>
        ) : filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
            ไม่มีรายการในหมวดนี้
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((r) => (
              <AdminReportCard key={r.id} report={r} onChanged={load} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
