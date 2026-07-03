import { AirVent, Lightbulb, Armchair, Projector, Droplets, DoorOpen, MoreHorizontal, type LucideIcon } from 'lucide-react'

export interface Category {
  id: string
  label: string
  icon: LucideIcon
}

export const CATEGORIES: Category[] = [
  { id: 'electric', label: 'ไฟฟ้า / แสงสว่าง', icon: Lightbulb },
  { id: 'aircon', label: 'เครื่องปรับอากาศ', icon: AirVent },
  { id: 'furniture', label: 'โต๊ะ / เก้าอี้', icon: Armchair },
  { id: 'equipment', label: 'อุปกรณ์การเรียน / โปรเจกเตอร์', icon: Projector },
  { id: 'plumbing', label: 'น้ำ / ห้องน้ำ', icon: Droplets },
  { id: 'door', label: 'ประตู / หน้าต่าง', icon: DoorOpen },
  { id: 'other', label: 'อื่น ๆ', icon: MoreHorizontal },
]

export function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id
}
