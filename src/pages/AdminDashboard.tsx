import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { CircleCheckBig, LoaderCircle, LogOut, MapPin, ShieldCheck, Trash2, TriangleAlert, XCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import {
  acknowledgeReport,
  deleteReport,
  deleteReportsOlderThan,
  fetchAdminReports,
  markFixed,
  rejectReport,
} from '../lib/reportsApi'
import { errorMessage } from '../lib/errorMessage'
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
  const [confirmDelete, setConfirmDelete] = useState(false)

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

  async function handleDelete() {
    setBusy(true)
    try {
      await deleteReport(report.id)
      onChanged()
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
        <div className="flex items-center gap-2">
          <StatusBadge status={report.status} />
          <button
            disabled={busy}
            onClick={() => setConfirmDelete(true)}
            title="ลบรายการนี้"
            className="text-slate-300 transition hover:text-rose-600 disabled:opacity-50"
          >
            <Trash2 size={16} />
          </button>
        </div>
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

      {confirmDelete && (
        <div className="mt-3 space-y-2 rounded-lg bg-rose-50 p-3 ring-1 ring-inset ring-rose-200">
          <p className="flex items-center gap-1.5 text-xs font-medium text-rose-700">
            <TriangleAlert size={14} />
            ลบรายการนี้ถาวร กู้คืนไม่ได้ ยืนยันหรือไม่?
          </p>
          <div className="flex gap-2">
            <button
              disabled={busy}
              onClick={handleDelete}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              {busy ? <LoaderCircle size={14} className="mx-auto animate-spin" /> : 'ลบถาวร'}
            </button>
            <button
              disabled={busy}
              onClick={() => setConfirmDelete(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500"
            >
              ยกเลิก
            </button>
          </div>
        </div>
      )}

      {!confirmDelete && noteMode && (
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

      {!confirmDelete && !noteMode && (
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

const AGE_OPTIONS = [
  { days: 7, label: '7 วัน' },
  { days: 30, label: '30 วัน' },
  { days: 90, label: '90 วัน' },
  { days: 180, label: '180 วัน' },
]

function BulkDeleteByAge({ onDeleted }: { onDeleted: () => void }) {
  const [days, setDays] = useState(30)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleConfirm() {
    setBusy(true)
    setError(null)
    try {
      const count = await deleteReportsOlderThan(days)
      setResult(count > 0 ? `ลบไปแล้ว ${count} รายการ` : 'ไม่มีรายการที่เก่ากว่าช่วงเวลานี้')
      setConfirming(false)
      onDeleted()
    } catch (err) {
      setError(errorMessage(err, 'ลบไม่สำเร็จ ลองอีกครั้ง'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
        <Trash2 size={16} className="text-slate-400" />
        ลบรายการเก่าตามระยะเวลา
      </p>
      <p className="mt-0.5 text-xs text-slate-400">ลบทุกรายการที่แจ้งเข้ามานานเกินกำหนด (ทุกสถานะ) ถาวร กู้คืนไม่ได้</p>

      {!confirming ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 outline-none focus:border-brand-400"
          >
            {AGE_OPTIONS.map((o) => (
              <option key={o.days} value={o.days}>
                เก่ากว่า {o.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              setConfirming(true)
              setResult(null)
              setError(null)
            }}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:text-rose-600"
          >
            ลบ
          </button>
          {result && <span className="text-xs text-slate-500">{result}</span>}
        </div>
      ) : (
        <div className="mt-3 space-y-2 rounded-lg bg-rose-50 p-3 ring-1 ring-inset ring-rose-200">
          <p className="flex items-center gap-1.5 text-xs font-medium text-rose-700">
            <TriangleAlert size={14} />
            ยืนยันลบทุกรายการที่เก่ากว่า {AGE_OPTIONS.find((o) => o.days === days)?.label} ถาวรหรือไม่?
          </p>
          <div className="flex gap-2">
            <button
              disabled={busy}
              onClick={handleConfirm}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
            >
              {busy ? <LoaderCircle size={14} className="mx-auto animate-spin" /> : 'ยืนยันลบ'}
            </button>
            <button
              disabled={busy}
              onClick={() => setConfirming(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500"
            >
              ยกเลิก
            </button>
          </div>
        </div>
      )}
      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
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
          <h1 className="text-base font-bold text-slate-800 sm:text-lg">แดชบอร์ดสมาชิกสภานักเรียน</h1>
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

        <BulkDeleteByAge onDeleted={load} />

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
