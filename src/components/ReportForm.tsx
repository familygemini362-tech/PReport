import { useRef, useState } from 'react'
import { CircleCheck, ImagePlus, LoaderCircle, Send, X } from 'lucide-react'
import { CATEGORIES } from '../lib/categories'
import { submitReport } from '../lib/reportsApi'
import { errorMessage } from '../lib/errorMessage'

interface Props {
  onSubmitted?: () => void
}

export default function ReportForm({ onSubmitted }: Props) {
  const [location, setLocation] = useState('')
  const [category, setCategory] = useState<string>('')
  const [description, setDescription] = useState('')
  const [reporterName, setReporterName] = useState('')
  const [reporterContact, setReporterContact] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFile(file: File | null) {
    setImageFile(file)
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImagePreview(file ? URL.createObjectURL(file) : null)
  }

  function reset() {
    setLocation('')
    setCategory('')
    setDescription('')
    setReporterName('')
    setReporterContact('')
    handleFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!location.trim() || !category || !description.trim()) {
      setError('กรุณากรอกสถานที่ หมวดหมู่ และรายละเอียดปัญหาให้ครบ')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await submitReport({
        location: location.trim(),
        category,
        description: description.trim(),
        reporter_name: reporterName.trim() || null,
        reporter_contact: reporterContact.trim() || null,
        imageFile,
      })
      reset()
      setDone(true)
      onSubmitted?.()
      setTimeout(() => setDone(false), 4000)
    } catch (err) {
      setError(errorMessage(err, 'ส่งรายงานไม่สำเร็จ ลองอีกครั้ง'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/50 sm:p-8"
    >
      <div>
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">แจ้งปัญหาห้องเรียน</h2>
        <p className="mt-1 text-sm text-slate-500">พบปัญหาอะไร แจ้งได้เลย สมาชิกสภานักเรียนจะรับเรื่องและดำเนินการให้เร็วที่สุด</p>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          สถานที่ / ห้อง <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="เช่น ห้อง 502, ห้องน้ำชั้น 2 อาคาร 1"
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          หมวดหมู่ปัญหา <span className="text-rose-500">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CATEGORIES.map((c) => {
            const Icon = c.icon
            const active = category === c.id
            return (
              <button
                type="button"
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center text-xs font-medium transition ${
                  active
                    ? 'border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-200'
                    : 'border-slate-200 text-slate-600 hover:border-brand-200 hover:bg-slate-50'
                }`}
              >
                <Icon size={20} strokeWidth={1.8} />
                {c.label}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          รายละเอียด <span className="text-rose-500">*</span>
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="อธิบายปัญหาที่พบ เช่น แอร์ไม่เย็น มีเสียงดัง"
          className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">แนบรูปภาพ (ถ้ามี)</label>
        {imagePreview ? (
          <div className="relative inline-block">
            <img src={imagePreview} alt="preview" className="h-28 w-28 rounded-xl object-cover ring-1 ring-slate-200" />
            <button
              type="button"
              onClick={() => handleFile(null)}
              className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-white shadow"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-brand-300 hover:text-brand-500"
          >
            <ImagePlus size={22} />
            <span className="text-[11px]">เพิ่มรูป</span>
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">ชื่อผู้แจ้ง (ไม่บังคับ)</label>
          <input
            type="text"
            value={reporterName}
            onChange={(e) => setReporterName(e.target.value)}
            placeholder="ไม่ระบุก็ได้"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">ช่องทางติดต่อกลับ (ไม่บังคับ)</label>
          <input
            type="text"
            value={reporterContact}
            onChange={(e) => setReporterContact(e.target.value)}
            placeholder="เบอร์โทร / Line ID"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
          />
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 ring-1 ring-inset ring-rose-200">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 disabled:opacity-60"
      >
        {submitting ? <LoaderCircle size={18} className="animate-spin" /> : <Send size={16} />}
        {submitting ? 'กำลังส่ง...' : 'ส่งรายงานปัญหา'}
      </button>

      {done && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-3xl bg-white/95 text-center backdrop-blur">
          <CircleCheck size={44} className="text-emerald-500" />
          <p className="font-semibold text-slate-800">ส่งรายงานเรียบร้อยแล้ว</p>
          <p className="text-sm text-slate-500">สมาชิกสภานักเรียนจะตรวจสอบและรับเรื่องโดยเร็วที่สุด</p>
        </div>
      )}
    </form>
  )
}
