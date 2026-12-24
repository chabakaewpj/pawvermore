# Pawvermore

แพลตฟอร์มรับเลี้ยงสุนัขและแมว (ไทย/English) / Bilingual dog and cat adoption platform
Bootstrap 5 + Vanilla JS · Node.js + Express · MongoDB + Mongoose · JWT

**Live URL:** ยังไม่ได้ deploy / not deployed yet (ใส่ลิงก์ที่นี่หลัง deploy / add it here after deploying)

## ทีม / Team
| ชื่อ / Name | หน้าที่ / Responsibility |
|---|---|
| Chabakaew Premjai | Full Stack: Frontend, Backend, Database, Deployment, Documentation |

## ติดตั้งและรัน / Install and run
ต้องมี / Requires: Node.js 20+, MongoDB (Community Server ในเครื่อง / local, หรือ / or MongoDB Atlas)

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

แก้ไฟล์ `.env` / Edit `.env`:

| Variable | ความหมาย / Meaning |
|---|---|
| `MONGODB_URI` | ที่อยู่ฐานข้อมูล / connection string |
| `JWT_SECRET` | ค่าสุ่ม 32 ตัวขึ้นไป / random, 32+ characters: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | บัญชีผู้ดูแลคนแรก (รหัส 8 ตัวขึ้นไป) / first admin (8+ characters) |
| `PORT`, `JWT_EXPIRES_IN` | ไม่บังคับ / optional |

```bash
npm run seed    # สร้าง admin + สัตว์เลี้ยง 20 ตัว (รันครั้งเดียว) / admin + 20 pets (once)
npm start       # http://localhost:3000
```

## เชื่อมต่อ MongoDB / MongoDB setup
**Local:** ติดตั้ง MongoDB Community Server แล้วเปิด service / install it and start the service:
`MONGODB_URI=mongodb://127.0.0.1:27017/pawvermore`

**Atlas:**
1. สร้าง Free cluster ที่ / Create a Free cluster at <https://cloud.mongodb.com>
2. Database Access: สร้าง user และรหัสผ่าน / create a database user
3. Network Access: เพิ่ม IP ของเครื่องคุณ (และของ host ตอน deploy) / add your IP (and the host's when deploying)
4. Connect → Drivers: คัดลอก string แล้วเติมชื่อฐานข้อมูล / copy the string and add the database name:
   `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/pawvermore`
   (อักขระพิเศษในรหัสต้อง URL-encode / URL-encode special characters in the password)

## ทดสอบ / Tests
```bash
npm test
```
ใช้ฐานข้อมูล `pawvermore_test` แยกต่างหากและลบทิ้งหลังจบ / uses a separate, disposable `pawvermore_test` database.
สำหรับ Atlas ให้ตั้ง / for Atlas set `MONGODB_URI_TEST` (ชื่อฐานข้อมูลต้องมีคำว่า `test` / the database name must contain `test`).

## API (ภาษาไทย)
| Method | Endpoint | Access | หน้าที่ |
|---|---|---|---|
| GET | `/api/health` | public | ตรวจสถานะเซิร์ฟเวอร์และฐานข้อมูล |
| GET | `/api/stats` | public | จำนวนสมาชิก |
| POST | `/api/auth/register` | public | สมัครสมาชิก |
| POST | `/api/auth/login` | public | เข้าสู่ระบบ รับ token |
| GET / PUT | `/api/auth/me` | สมาชิก | ดู / แก้ไขโปรไฟล์ตัวเอง |
| GET | `/api/pets`, `/api/pets/:id` | public | ดูสัตว์เลี้ยงทั้งหมด / รายตัว |
| POST | `/api/pets` | staff, admin | เพิ่มสัตว์เลี้ยง |
| PUT / DELETE | `/api/pets/:id` | staff, admin | แก้ไข / ลบสัตว์เลี้ยง |
| GET | `/api/applications` | สมาชิก | ดูคำขอ (staff เห็นทั้งหมด, สมาชิกเห็นของตัวเอง) |
| GET | `/api/applications/mine`, `/api/applications/:id` | สมาชิก | คำขอของฉัน / รายการเดียว |
| POST | `/api/applications` | สมาชิก | ยื่นคำขอรับเลี้ยง |
| PUT | `/api/applications/:id` | เจ้าของ / staff | แก้ข้อความคำขอ / อนุมัติหรือปฏิเสธ |
| DELETE | `/api/applications/:id` | เจ้าของ / admin | ยกเลิกคำขอที่รออยู่ / ลบ |
| GET | `/api/users`, `/api/users/:id` | staff, admin | ดูสมาชิก |
| PUT / DELETE | `/api/users/:id` | admin | เปลี่ยนข้อมูล/สิทธิ์ / ลบสมาชิก |
| GET / POST | `/api/followups` | staff, admin | ดู / เพิ่มบันทึกติดตามผล |
| GET / PUT / DELETE | `/api/followups/:id` | staff, admin | ดู / แก้ / ลบบันทึก |
| POST | `/api/messages` | public | ส่งข้อความติดต่อ |
| GET | `/api/messages`, `/api/messages/:id` | staff, admin | อ่านข้อความ |
| PUT / DELETE | `/api/messages/:id` | staff, admin | แก้ / ลบข้อความ |
| GET | `/api/logs` | staff, admin | กิจกรรมล่าสุด 20 รายการ |

## API (English)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | public | Server and database status |
| GET | `/api/stats` | public | Member count |
| POST | `/api/auth/register` | public | Create an account |
| POST | `/api/auth/login` | public | Log in and receive a token |
| GET / PUT | `/api/auth/me` | logged in | View / edit own profile |
| GET | `/api/pets`, `/api/pets/:id` | public | List pets / get one |
| POST | `/api/pets` | staff, admin | Add a pet |
| PUT / DELETE | `/api/pets/:id` | staff, admin | Edit / delete a pet |
| GET | `/api/applications` | logged in | List applications (staff: all, members: own) |
| GET | `/api/applications/mine`, `/api/applications/:id` | logged in | My applications / one application |
| POST | `/api/applications` | logged in | Apply to adopt |
| PUT | `/api/applications/:id` | owner / staff | Edit application text / approve or reject |
| DELETE | `/api/applications/:id` | owner / admin | Cancel a pending one / delete |
| GET | `/api/users`, `/api/users/:id` | staff, admin | List / view members |
| PUT / DELETE | `/api/users/:id` | admin | Edit details or role / delete member |
| GET / POST | `/api/followups` | staff, admin | List / add follow-ups |
| GET / PUT / DELETE | `/api/followups/:id` | staff, admin | View / edit / delete a follow-up |
| POST | `/api/messages` | public | Send a contact message |
| GET | `/api/messages`, `/api/messages/:id` | staff, admin | Read messages |
| PUT / DELETE | `/api/messages/:id` | staff, admin | Edit / delete a message |
| GET | `/api/logs` | staff, admin | Latest 20 activity logs |

Protected endpoints: `Authorization: Bearer <token>`. Errors are JSON `{ "error": "..." }` with 400, 401, 403, 404, 409, 429 or 500.

## Deploy (Render + MongoDB Atlas)
1. Push โปรเจกต์ขึ้น GitHub / push to GitHub:
   ```bash
   git remote add origin https://github.com/<user>/pawvermore.git
   git push -u origin main
   ```
2. เตรียม Atlas ตามหัวข้อด้านบน แล้วรัน `npm run seed` จากเครื่องคุณโดยให้ `MONGODB_URI` ใน `.env` ชี้ไป Atlas
   / Set up Atlas, then run `npm run seed` locally with `.env` pointing at Atlas.
3. <https://render.com> → New → **Blueprint** → เลือก repo / pick the repo (`render.yaml`).
4. ใส่ `MONGODB_URI` เมื่อถูกถาม (`JWT_SECRET` สร้างให้อัตโนมัติ) / enter `MONGODB_URI` when asked (`JWT_SECRET` is generated).
5. เพิ่ม outbound IP ของ Render ใน Atlas Network Access (ดูปุ่ม Connect ของ service)
   / Add Render's outbound IP ranges (service → Connect) to Atlas Network Access.
6. เปิด `https://<service>.onrender.com/api/health` ต้องได้ `{"status":"ok"}` แล้วใส่ Live URL ด้านบน / check it, then fill in Live URL.

แผนฟรีของ Render จะหยุดพักเมื่อไม่มีคนใช้ 15 นาที ครั้งแรกหลังจากนั้นจะช้าประมาณ 1 นาที ให้เปิดเว็บก่อนนำเสนอ
/ Render's free service sleeps after 15 idle minutes and takes about a minute to wake: open it before a demo.

## โครงสร้างและคำอธิบายโค้ด / Structure and code guide
- [คู่มือภาษาไทย](docs/CODE_GUIDE.th.md)
- [English guide](docs/CODE_GUIDE.en.md)
