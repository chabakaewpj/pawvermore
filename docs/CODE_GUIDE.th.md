# คู่มืออธิบายโค้ด Pawvermore

## 1. หน้าที่ของแต่ละส่วน
- **Frontend (`public/`)**: หน้าเว็บ 6 หน้า ใช้ Bootstrap Grid, Navbar แบบ responsive และ JavaScript ควบคุม DOM
- **Backend (`src/`, `server.js`)**: Express ให้บริการไฟล์หน้าเว็บ (`express.static`) และ REST API
- **Database**: MongoDB เก็บข้อมูลจริงทั้งหมด เข้าถึงผ่าน Mongoose
- **Auth**: bcrypt เก็บรหัสผ่านแบบ hash, JWT ยืนยันตัวตน, role กำหนดสิทธิ์

| หน้า | ใช้ทำอะไร |
|---|---|
| index.html | หน้าแรก สถิติ สัตว์แนะนำ |
| pets.html | ค้นหา/กรอง ดูรายละเอียด ยื่นคำขอ |
| tracking.html | ดู แก้ไข ยกเลิกคำขอ และประวัติ |
| profile.html | แก้โปรไฟล์ |
| contact.html | ส่งข้อความ |
| admin.html | จัดการสัตว์ คำขอ สมาชิก ติดตามผล ข้อความ logs |

## 2. โครงสร้างโฟลเดอร์
```
pawvermore/
├── server.js               จุดเริ่มต้น: ต่อ DB แล้วเปิด server
├── package.json            dependencies และคำสั่ง npm
├── .env.example            ตัวอย่างตัวแปรสภาพแวดล้อม
├── render.yaml             ตั้งค่า deploy บน Render
├── src/
│   ├── app.js              ประกอบ middleware และ routes
│   ├── config/  env.js, db.js                อ่าน .env และต่อ MongoDB
│   ├── models/  Pet, User, Application, Followup, Message, Log, base   Schema/Model
│   ├── middleware/  auth, errors, validateId ตรวจ login, สิทธิ์, id, error
│   ├── routes/  auth, pets, applications, users, followups, messages, misc  REST API
│   └── utils/   HttpError, pick
├── public/
│   ├── index / pets / tracking / profile / contact / admin .html   หน้าเว็บ
│   ├── css/style.css       สไตล์เดิมของโปรเจกต์
│   └── js/  i18n, common, layout, pages/*    logic ฝั่งหน้าเว็บ
├── scripts/ seed.js, pets.seed.json          ข้อมูลตั้งต้น
└── tests/   api.test.js                      ทดสอบอัตโนมัติ
```

## 3. ไฟล์ที่แก้และไฟล์ใหม่
ต้นฉบับมีไฟล์เดียว คือ HTML ซึ่งตอนนี้แยกเป็น:
- **ดัดแปลงจากต้นฉบับ:** หน้า HTML 6 หน้า, `css/style.css` (CSS เดิม + กฎสำหรับจอเล็ก), `js/layout.js` (navbar, footer, modal), `js/i18n.js`, `js/common.js`, `js/pages/*`, `scripts/pets.seed.json` (สัตว์ 20 ตัวเดิม)
- **ใหม่:** `server.js`, `src/`, `scripts/seed.js`, `tests/`, `.env.example`, `.gitignore`, `package.json`, `render.yaml`, `README.md`, `docs/`
- **เอาออก:** ฐานข้อมูลจำลองใน `localStorage`, บัญชีและรหัสผ่านที่ฝังในโค้ด, หน้าต่างโค้ดตัวอย่างและปุ่มสร้าง ZIP (ไม่มีปุ่มเปิดใช้งาน และถูกแทนด้วยโค้ดจริง)
- **แก้บั๊ก:** XSS จาก `innerHTML`, ปุ่ม login ไม่ซ่อนหลังเข้าสู่ระบบ, staff เปลี่ยนสิทธิ์ตัวเองเป็น admin ได้, ตาราง tracking/admin ไม่เปลี่ยนภาษา

## 4. Frontend คุยกับ Backend อย่างไร
ทุกหน้าใช้ฟังก์ชัน `api()` ใน `common.js` ซึ่งเรียก `fetch('/api/...')`, แนบ JSON และ token แล้วแปลง error เป็นข้อความแจ้งเตือน
ลำดับ: กรอกฟอร์ม → `validateForm` → `api()` → route ของ Express → Mongoose → MongoDB → JSON กลับมา → วาด DOM ใหม่

```js
// public/js/pages/contact.js
onSubmit('contactForm', async (form) => {          // validate the form first
  const body = { name: $('contactName').value, email: $('contactEmail').value, /* ... */ };
  await api('/messages', { method: 'POST', body }); // fetch('/api/messages')
  resetForm(form);                                  // update the DOM
  showToast(t('message_sent'));
});
```

## 5. REST API และ 4 methods
ตัวอย่างจาก `src/routes/pets.js` (ย่อ) `:id` คือ Path Parameter และ `req.body` คือ JSON ที่ส่งมา (แปลงโดย `express.json()`)

```js
router.get('/:id', async (req, res) => res.json(await findPet(req.params.id)));       // READ
router.post('/', staffOnly, async (req, res) => {
  const pet = await Pet.create(pick(req.body, FIELDS));                              // CREATE
  res.status(201).json(pet);
});
router.put('/:id', staffOnly, async (req, res) => {
  const pet = await findPet(req.params.id);
  pet.set(pick(req.body, FIELDS));
  await pet.save();                                                                  // UPDATE
  res.json(pet);
});
router.delete('/:id', staffOnly, async (req, res) => {
  const pet = await findPet(req.params.id);
  await pet.deleteOne();                                                             // DELETE
  res.json({ deleted: true });
});
```
`pick()` รับเฉพาะ field ที่อนุญาต กันการส่ง `role: 'admin'` แฝงมา Express 5 ส่ง error จาก `async` ไปที่ `errorHandler` ให้อัตโนมัติ

## 6. Schema และ Model
Schema กำหนดรูปร่างและกฎของข้อมูล ส่วน Model คือตัวที่ใช้ CRUD (`find`, `create`, `save`, `deleteOne`)

```js
//  src/models/Pet.js
const petSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 80 },
  type: { type: String, required: true, enum: ['Dog', 'Cat'] },
  age:  { type: Number, required: true, min: 0.1 },
  status: { type: String, enum: ['Available','Pending','Adopted'], default: 'Available' },
}, { timestamps: true });
module.exports = mongoose.model('Pet', petSchema);
```
| Model | ข้อมูล |
|---|---|
| Pet | สัตว์เลี้ยง (entity หลัก) |
| User | สมาชิก, `passwordHash`, role |
| Application | คำขอ อ้างอิง User และ Pet |
| Followup | บันทึกติดตามผล |
| Message | ข้อความติดต่อ |
| Log | ประวัติกิจกรรม |

## 7. การเชื่อมต่อ MongoDB
```js
// server.js
connectDB(mongoUri).then(() => app.listen(port));
// src/config/db.js
await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
```
server จะเปิดพอร์ตหลังต่อฐานข้อมูลสำเร็จเท่านั้น ถ้าต่อไม่ได้จะแจ้ง error แล้วหยุด

## 8. CRUD ทั้งระบบ
| ข้อมูล | เพิ่ม | ดู | แก้ | ลบ |
|---|---|---|---|---|
| สัตว์เลี้ยง | admin.html | ทุกคน | admin.html | admin.html |
| คำขอ | สมาชิก | tracking/admin | เจ้าของ (ข้อความ), staff (สถานะ) | เจ้าของ (ที่รออยู่), admin |
| สมาชิก | สมัครเอง | admin.html | profile/admin | admin |
| ติดตามผล | staff | staff | staff | staff |
| ข้อความ | ทุกคน | staff | ผ่าน API | staff |

**กฎการรับเลี้ยง:** ยื่นคำขอ → สัตว์เป็น `Pending` → อนุมัติเป็น `Adopted` หรือปฏิเสธ/ยกเลิกกลับเป็น `Available`
การยื่นใช้ `findOneAndUpdate` เงื่อนไข `status: 'Available'` จึงมีผู้ได้สิทธิ์เพียงคนเดียวแม้กดพร้อมกัน

## 9. Login และ Authentication
```js
const passwordHash = await bcrypt.hash(password, 12);                 // register
const ok = await bcrypt.compare(password, user.passwordHash);         // login
const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: '8h' });
const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] }); // requireAuth
router.post('/', requireAuth, requireRole('admin', 'staff'), handler);   // access control
```
1. สมัคร: เก็บเฉพาะ hash, role เป็น `customer` เสมอ
2. Login: ได้ token เก็บใน `sessionStorage` (ปิดแท็บแล้วออกจากระบบ)
3. ทุก request ที่ต้อง login: `requireAuth` ตรวจ token และโหลด user จาก DB ใหม่ สิทธิ์ที่เปลี่ยนจึงมีผลทันที
4. `requireRole` ตรวจสิทธิ์ที่ server (การซ่อนปุ่มบนหน้าเว็บเป็นเพียงความสะดวก)

ป้องกันเพิ่มเติม: จำกัดจำนวนครั้ง login, `helmet` (CSP), `sanitizeFilter` กัน NoSQL injection, escape ข้อความก่อนแสดง
ข้อจำกัด: ยังไม่มีระบบลืมรหัสผ่านและยืนยันอีเมล

## 10. ตัวแปรสภาพแวดล้อม (`.env`)
`dotenv` โหลดค่าใน `src/config/env.js` และหยุดทันทีถ้าไม่มี `MONGODB_URI` หรือ `JWT_SECRET` ไฟล์ `.env` อยู่ใน `.gitignore` ห้าม commit

## 11–12. ติดตั้งและรันในเครื่อง
ดู [README](../README.md#ติดตั้งและรัน--install-and-run): `npm install` → สร้าง `.env` → `npm run seed` → `npm start`

## 13. ทดสอบ API และฐานข้อมูล
`npm test` รัน 8 ชุด: seed, login, สิทธิ์, CRUD, ขั้นตอนรับเลี้ยง, followups/messages, สมาชิก และ **restart server แล้วข้อมูลยังอยู่**

ทดสอบเองด้วย curl (Git Bash/macOS/Linux):
```bash
BASE=http://localhost:3000/api
# Login: copy "token" from the response
curl -X POST $BASE/auth/login -H "Content-Type: application/json" \
  -d '{"email":"YOUR_ADMIN_EMAIL","password":"YOUR_ADMIN_PASSWORD"}'
TOKEN=paste_token_here

# POST
curl -X POST $BASE/pets -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Demo","type":"Dog","breed":"Mixed","age":2,"gender":"Male","health":"Good","vaccine":"Done","desc":"Demo pet","image":"https://placehold.co/600x400"}'
ID=paste_id_here
# GET
curl $BASE/pets/$ID
# PUT
curl -X PUT $BASE/pets/$ID -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"name":"Demo 2"}'
# DELETE
curl -X DELETE $BASE/pets/$ID -H "Authorization: Bearer $TOKEN"
```
ตรวจใน MongoDB Compass: เปิดฐานข้อมูล `pawvermore` → collection `pets` แล้ว restart server และเรียก GET อีกครั้ง

## 14. Deploy
ดู [README หัวข้อ Deploy](../README.md#deploy-render--mongodb-atlas)
