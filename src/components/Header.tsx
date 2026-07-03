import { Link } from 'react-router-dom'
import { School, ShieldCheck } from 'lucide-react'

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-bold text-slate-800">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <School size={18} />
          </span>
          <span className="text-base sm:text-lg">แจ้งปัญหาห้องเรียน</span>
        </Link>
        <Link
          to="/admin"
          className="flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:text-brand-700 sm:text-sm"
        >
          <ShieldCheck size={16} />
          สำหรับสมาชิกสภานักเรียน
        </Link>
      </div>
    </header>
  )
}
