# ReHome — ระบบส่งต่อสิ่งของเพื่อผู้ขาดแคลน

CS319 Final Project — Full-Stack Donation Matching Platform

---

## สรุประบบ

ReHome เชื่อมต่อผู้บริจาคสิ่งของกับองค์กรการกุศลและชุมชนที่ต้องการความช่วยเหลือ โดยมีระบบจับคู่ ติดตามสถานะ และจัดการข้อมูลผ่าน Admin Dashboard

---

## Tech Stack

| Layer     | Technology |
|-----------|------------|
| Backend   | Node.js · Express 4 · TypeScript 5 · Prisma 5 · PostgreSQL |
| Frontend  | React 18 · TypeScript 5 · Vite 5 · TailwindCSS 3 |
| State     | TanStack Query v5 · Zustand v5 |
| Routing   | React Router v7 |
| HTTP      | Axios 1.7 |
| UI        | Lucide React · React Hot Toast · clsx |

---

## Project Structure

```
FinalProject/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma     ← DB schema (6 models + 5 enums)
│   │   └── seed.ts           ← Demo data (16 users, 5 orgs, 20 donations, 15 requests, 8 matches)
│   └── src/
│       ├── server.ts         ← Express entry point (port 3001)
│       ├── controllers/      ← 7 controllers
│       ├── routes/           ← 7 route files
│       ├── middleware/       ← auth, validate, errorHandler
│       ├── lib/prisma.ts     ← Prisma singleton
│       └── types/index.ts    ← DTOs
└── frontend/
    ├── vite.config.ts        ← Dev proxy /api → localhost:3001
    └── src/
        ├── api/              ← 7 Axios wrappers (donations, requests, matches, orgs, users, stats, messages)
        ├── hooks/            ← 7 TanStack Query hooks
        ├── components/       ← Shared components + UI primitives
        ├── pages/            ← 6 pages (Home, Donations, Requests, Matches, Admin + detail pages)
        ├── store/            ← Zustand (currentUser, filters, deleteTarget)
        ├── types/            ← TypeScript interfaces
        └── utils/formatters.ts
```

---

## ขั้นตอนการติดตั้งและรัน

### 1. ตั้งค่าฐานข้อมูล

สร้าง PostgreSQL database แล้ว copy `.env.example` เป็น `.env`:

```bash
cd backend
cp .env.example .env
# แก้ไข DATABASE_URL ใน .env ให้ตรงกับ DB ของคุณ
```

### 2. ติดตั้ง Backend

```bash
cd backend
npm install
npx prisma generate       # generate Prisma client
npx prisma migrate deploy # สร้างตาราง
npm run db:seed           # ใส่ข้อมูล demo
npm run dev               # รัน API server ที่ port 3001
```

### 3. ติดตั้ง Frontend

```bash
cd frontend
npm install
npm run dev              # รัน Vite dev server ที่ port 5173
```

เปิดเบราว์เซอร์ที่ `http://localhost:5173`

---

## ระบบสมาชิก (Authentication)

ระบบมี Authentication จริง (JWT) — สมัครสมาชิก / เข้าสู่ระบบผ่านหน้า Login

สมัครได้ 2 บทบาท: **ผู้บริจาค (DONOR)** และ **องค์กร (ORGANIZATION)**

บัญชีทดสอบหลังรัน seed:

| Email | Password | บทบาท |
|-------|----------|-------|
| admin@rehome.th | admin1234 | ADMIN |
| nattharika.boon@bumail.net | aum1234 | DONOR |
| org.banlek@gmail.com | org12345 | ORGANIZATION |

ดูบัญชีทดสอบทั้งหมดได้ที่ `README-INSTALL.md`

---

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | /api/health | Health check | — |
| GET/POST | /api/donations | รายการบริจาค | — |
| GET/PUT/DELETE | /api/donations/:id | สิ่งของบริจาครายการ | — |
| GET/POST | /api/requests | รายการความต้องการ | — |
| GET/PUT/DELETE | /api/requests/:id | ความต้องการรายการ | — |
| GET/POST | /api/matches | การจับคู่ | — |
| GET/PUT/DELETE | /api/matches/:id | การจับคู่รายการ | — |
| GET | /api/organizations | องค์กร | — |
| POST | /api/organizations | สร้างองค์กร | — |
| PUT | /api/organizations/:id | อัปเดต (verified = Admin) | Admin ถ้า verified |
| DELETE | /api/organizations/:id | ลบองค์กร | Admin |
| GET | /api/users | รายการผู้ใช้ | Admin |
| POST | /api/users | สร้างผู้ใช้ | Admin |
| PUT | /api/users/:id | อัปเดต (role = Admin) | Admin ถ้า role |
| DELETE | /api/users/:id | ลบผู้ใช้ | Admin |
| GET | /api/messages/match/:matchId | ข้อความในการจับคู่ | — |
| POST | /api/messages | ส่งข้อความ | — |
| GET | /api/stats | สถิติระบบ | — |

---

## Donation Status Flow

```
AVAILABLE → (org sends match request) → PENDING
PENDING   → (donor approves)          → MATCHED
PENDING   → (donor rejects)           → AVAILABLE
MATCHED   → (delivery confirmed)      → DELIVERED
```

---

## หมายเหตุ

- ระบบ Authentication ใช้ JWT จริง (login/register ผ่าน API)
- รูปภาพถูก compress และเก็บเป็น base64 ใน DB (ไม่ใช้ external storage)
- สำหรับ production จริง ควรเปลี่ยนเป็น object storage (S3/Cloudflare R2)

## ลิงก์ Production (Deploy)

- **Frontend:** https://re-home-cs319-two.vercel.app
- **Backend API:** https://rehome-backend-rgc5.onrender.com/api
- **Database:** PostgreSQL บน Render (ออนไลน์ตลอด)
