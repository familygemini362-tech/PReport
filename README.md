# ระบบแจ้งปัญหาห้องเรียน

เว็บแจ้งปัญหาห้องเรียน พร้อมสถิติ/กราฟ และแดชบอร์ดสมาชิกสภานักเรียนสำหรับยืนยันรับเรื่อง → แก้ไข/ปัดตก

สร้างด้วย React + Vite + TailwindCSS + Supabase

## รันตอนพัฒนา (ยังไม่ต่อ Supabase ก็รันได้ — จะเข้าโหมดทดลองอัตโนมัติ)

```
npm install
npm run dev
```

## เชื่อมต่อ Supabase (ทำจริง)

1. เปิดโปรเจกต์ Supabase → **SQL Editor** → รันไฟล์ [`sql/schema.sql`](sql/schema.sql) ทั้งไฟล์
   - สร้างตาราง `reports`, RLS policy, view สำหรับหน้าสาธารณะ และ storage bucket สำหรับรูปภาพ
2. ไปที่ **Authentication → Users → Add user** สร้างบัญชีสมาชิกสภานักเรียน (อีเมล + รหัสผ่าน) — นี่คือบัญชีเดียวที่ล็อกอินหน้า `/admin/login` ได้
3. ไปที่ **Settings → API** คัดลอก **Project URL** และ **`anon public` key** (⚠️ ห้ามใช้ `service_role`/secret key ในเว็บนี้เด็ดขาด เพราะเว็บนี้รันในเบราว์เซอร์ผู้ใช้ทั่วไป)
4. คัดลอก `.env.example` เป็น `.env` แล้วใส่ค่า:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=xxxxxxxx
   ```
5. รัน `npm run dev` ใหม่ — แบนเนอร์ "โหมดทดลอง" จะหายไป และข้อมูลจะเก็บจริงบน Supabase

## โครงสร้างหน้า

- `/` — หน้าแรกสาธารณะ: ฟอร์มแจ้งปัญหา + สถิติ/กราฟ + รายการแจ้งล่าสุด
- `/admin/login` — เข้าสู่ระบบสมาชิกสภานักเรียน
- `/admin` — แดชบอร์ด: ยืนยันรับเรื่อง / ทำเครื่องหมายแก้ไขแล้ว / ปัดตก

## Deploy

Build เป็น static site ธรรมดา (`npm run build` → โฟลเดอร์ `dist/`) นำไป deploy กับ Vercel, Netlify, Cloudflare Pages ได้เลย — อย่าลืมตั้งค่า environment variables `VITE_SUPABASE_URL` และ `VITE_SUPABASE_ANON_KEY` บนแพลตฟอร์มที่ deploy ด้วย
