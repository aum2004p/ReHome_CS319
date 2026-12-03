# ReHome — คู่มือติดตั้งสำหรับอาจารย์ผู้ตรวจ

> ⏱️ เวลาติดตั้งทั้งหมด: **15-20 นาที**

---

## 📋 สิ่งที่ต้องติดตั้งก่อน (Prerequisites)

1. **Node.js** (v18 ขึ้นไป) — [ดาวน์โหลด](https://nodejs.org/)
2. **PostgreSQL** (v14 ขึ้นไป) — [ดาวน์โหลด](https://www.postgresql.org/download/)

ตรวจสอบว่าติดตั้งแล้วด้วยคำสั่ง:
```bash
node --version    # ควรได้ v18+
npm --version
psql --version    # ควรได้ v14+
```

---

## 🚀 ขั้นตอนติดตั้ง (5 ขั้นตอนหลัก)

### 1️⃣ แตกไฟล์ซิปและเปิด Terminal

```bash
cd FinalProject
```

---

### 2️⃣ สร้างฐานข้อมูล PostgreSQL

เปิด **pgAdmin** หรือ **psql** แล้วรันคำสั่ง SQL:

```sql
CREATE DATABASE rehome_db;
```

หรือใช้ Terminal:
```bash
psql -U postgres
CREATE DATABASE rehome_db;
\q
```

**หมายเหตุ:** จดชื่อ user, password, port ของ PostgreSQL ไว้ (จะใช้ในขั้นตอนถัดไป)

---

### 3️⃣ ติดตั้ง Backend

```bash
cd backend
npm install
```

**สร้างไฟล์ `.env`** (copy จาก `.env.example`):

**Windows:**
```bash
copy .env.example .env
```

**macOS/Linux:**
```bash
cp .env.example .env
```

**แก้ไขไฟล์ `.env`** ให้ตรงกับ PostgreSQL ของท่าน:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/rehome_db?schema=public"
PORT=3001
NODE_ENV=development
JWT_SECRET="rehome-super-secret-key-change-in-production-min-32-chars"
JWT_EXPIRES="7d"
```

🔧 แทนที่:
- `postgres` → username ของท่าน (ถ้าไม่ใช่ postgres)
- `YOUR_PASSWORD` → password ที่ตั้งตอนติดตั้ง PostgreSQL
- `5432` → port ของ PostgreSQL (ปกติคือ 5432)

**รัน Migration และ Seed ข้อมูล:**

```bash
npx prisma migrate deploy
npx prisma db seed
```

✅ **ผลลัพธ์ที่ควรได้:**
```
✅ Seed complete!
   Admin:    admin@rehome.th / admin1234
   ณัฐริกา: nattharika.boon@bumail.net / aum1234
   Org:      org.banlek@gmail.com / org12345

   Users: 16
   Organizations: 5
   Donations: 20
   Requests: 15
   Matches: 8
```

---

### 4️⃣ ติดตั้ง Frontend

**เปิด Terminal ใหม่** (ให้ backend อยู่ใน terminal เดิม) แล้ว:

```bash
cd ../frontend
npm install
```

---

### 5️⃣ รันระบบ

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

ควรเห็น:
```
🚀 Server running on http://localhost:3001
✅ Database connected
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

ควรเห็น:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

---

## 🌐 เปิดเว็บ

เปิดเบราว์เซอร์ไปที่: **http://localhost:5173**

---

## 👤 บัญชีทดสอบ (ใช้ Login ทันทีหลัง Seed)

| ประเภท | Email | Password | หมายเหตุ |
|--------|-------|----------|----------|
| **แอดมิน** | admin@rehome.th | admin1234 | เห็นทุกอย่าง อนุมัติองค์กร |
| **ผู้บริจาค (หลัก)** | nattharika.boon@bumail.net | aum1234 | ณัฐริกา บุญส่ง — มีของบริจาค 2 รายการ |
| **ผู้บริจาค** | somchai@gmail.com | donor1234 | สมชาย ใจดี |
| **องค์กร** | org.banlek@gmail.com | org12345 | มูลนิธิบ้านเล็ก (verified) |
| **องค์กร** | org.samaimai@gmail.com | org12345 | ศูนย์ฝึกอาชีพสมัยใหม่ (verified) |

---

## 📊 ข้อมูลตัวอย่างที่ถูก Seed

- ✅ **16 Users** (1 admin + 10 donors + 5 orgs)
- ✅ **5 Organizations** (4 verified)
- ✅ **20 Donations** (สถานะหลากหลาย: AVAILABLE, MATCHED, DELIVERED)
- ✅ **15 Requests** (OPEN, FULFILLED, PARTIALLY_FULFILLED)
- ✅ **8 Matches** (PENDING, APPROVED, DELIVERED)
- ✅ **10 Messages** (ข้อความแชทระหว่าง donor-org)

**ทุกอย่างพร้อมทดสอบทันทีหลังรัน seed!** 🎉

---

## 🔧 Troubleshooting

### ❌ Error: "password authentication failed"
→ แก้ไข `DATABASE_URL` ใน `.env` ให้ตรงกับ PostgreSQL ของท่าน

### ❌ Error: "Port 3001 already in use"
→ เปลี่ยน `PORT=3002` ใน `.env` แล้วแก้ที่ frontend `src/api/axios.ts` → `baseURL: 'http://localhost:3002/api'`

### ❌ Error: "prisma command not found"
→ ติดตั้งใหม่: `npm install --save-dev prisma @prisma/client`

### ❌ Seed ซ้ำ (unique constraint error)
→ รัน reset ก่อน: `npx prisma migrate reset` (ลบข้อมูลเดิมหมด แล้ว seed ใหม่)

---

## 📸 ภาพ Database Schema

ดูได้ที่: `docs/schema-erd.svg` (เปิดด้วยเบราว์เซอร์)

---

## 📧 ติดต่อนักศึกษา

- **ชื่อ:** ณัฐริกา บุญส่ง
- **Email:** nattharika.boon@bumail.net
- **รหัส:** 1660701846

---

**หมายเหตุ:** ถ้าต้องการ **reset ข้อมูลทั้งหมด** (เริ่มใหม่):
```bash
cd backend
npx prisma migrate reset
# จะลบข้อมูลเก่า แล้วรัน migration + seed ใหม่อัตโนมัติ
```
