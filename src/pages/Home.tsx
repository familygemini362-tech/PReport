import { Sparkles, TriangleAlert } from 'lucide-react'
import ReportForm from '../components/ReportForm'
import StatsSection from '../components/StatsSection'
import ReportsFeed from '../components/ReportsFeed'
import { usePublicReports } from '../hooks/usePublicReports'
import { isSupabaseConfigured } from '../lib/supabase'

const HERO_IMAGE = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1600&q=80'

export default function Home() {
  const { reports, loading, error, refresh } = usePublicReports()

  return (
    <div>
      {!isSupabaseConfigured && (
        <div className="bg-amber-400 px-4 py-2 text-center text-xs font-medium text-amber-950">
          โหมดทดลอง — ยังไม่ได้เชื่อมต่อฐานข้อมูลจริง ข้อมูลที่ส่งจะถูกเก็บไว้ในเบราว์เซอร์นี้เท่านั้น
        </div>
      )}
      {isSupabaseConfigured && error && (
        <div className="flex items-center justify-center gap-2 bg-rose-500 px-4 py-2 text-center text-xs font-medium text-white">
          <TriangleAlert size={14} />
          โหลดข้อมูลไม่สำเร็จ ({error}) — ตรวจสอบว่ารัน sql/schema.sql ในโปรเจกต์ Supabase แล้วหรือยัง
        </div>
      )}

      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_IMAGE} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-900/80 via-brand-900/70 to-slate-50" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-2xl text-center text-white">
            <span className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium ring-1 ring-inset ring-white/30">
              <Sparkles size={14} />
              ระบบแจ้งปัญหาห้องเรียนออนไลน์
            </span>
            <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">
              เจอปัญหาในห้องเรียน?<br className="hidden sm:block" /> แจ้งเราได้ทันที
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-sm text-white/85 sm:text-base">
              ไฟดับ แอร์เสีย โต๊ะเก้าอี้ชำรุด หรือปัญหาอื่น ๆ — แจ้งผ่านมือถือได้ง่าย ๆ
              สมาชิกสภานักเรียนจะรับเรื่องและติดตามจนกว่าจะแก้ไขเสร็จ
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-16 px-4 pb-20 pt-10 sm:px-6">
        <div className="mx-auto -mt-24 max-w-xl sm:-mt-32">
          <ReportForm onSubmitted={refresh} />
        </div>

        <StatsSection reports={reports} loading={loading} />
        <ReportsFeed reports={reports} loading={loading} />
      </main>
    </div>
  )
}
