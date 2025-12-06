📌 ภาพรวมโครงการ
ระบบนี้ถูกออกแบบเพื่อให้สวนสัตว์ขอนแก่นสามารถ:
บริหารจัดการ Locations (สถานที่ต่าง ๆ เช่น ร้านค้า จุดขึ้นรถ ห้องพยาบาล)
จัดการ Event, News และ Animal  พร้อมรูปภาพ
แสดงข้อมูลผ่าน User Portal (map.html) ใช้ Google Maps
ใช้ Marker แบบ dynamic, มีสถานะ available/unavailable
รองรับ Translation (EN/TH) ทั้งฝั่ง Admin และ User
มีระบบ Role-based Access Control เช่น SUPER_ADMIN / EVENT_ADMIN / LOCATION_ADMIN
เก็บ สถิติผู้ใช้งาน (visits/day, visits/total)

🧩 สถาปัตยกรรมระบบ
Frontend (Admin) — HTML / CSS / JS
Frontend (User) — HTML / CSS / JS
Backend — Node.js + Express.js
Database — MySQL / MariaDB
Services — Google Maps API

Flow:
ผู้ใช้เปิดหน้า Admin/User → โหลด Translator → โหลด Header/Components
Frontend เรียก API ผ่าน /api/...
Backend ตรวจสอบ token → จัดการข้อมูล → คืน JSON
User Map แสดงข้อมูลบน Google Maps ด้วย Advanced Marker Element

🛠 เทคโนโลยีที่ใช้
Backend
Node.js
Express.js
MySQL (mysql2/promise)
Formidable (อัปโหลดไฟล์)
Helmet (CSP)
CORS
JWT Authentication

Frontend
HTML / CSS / JavaScript
SweetAlert2
Choices.js
Google Maps JavaScript API (Advanced Marker)

System
LocalStorage / SessionStorage
Translation JSON System
Role-based Rendering

⚙ การตั้งค่าและติดตั้ง
1) ติดตั้ง Dependencies
npm install

2) ตั้งค่า Database
สร้างฐานข้อมูล และ import โครงสร้างตารางตาม ER Diagram (ดูด้านล่าง)

3) สร้าง .env
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=zoo_db
PORT=8000
JWT_SECRET=zoo_secret_2025
GOOGLE_MAPS_API_KEY=YOUR_KEY_HERE

🔐 ตัวแปรสภาพแวดล้อม ENV
ตัวแปร	                          ความหมาย
DB_HOST	                         Host ของฐานข้อมูล
DB_USER	                         Username
DB_PASS	                         Password
DB_NAME	                         Database name
JWT_SECRET	                     Secret key สำหรับ JWT
GOOGLE_MAPS_API_KEY	             API key สำหรับ Google Maps
PORT	                         Port ของ backend

▶ เริ่มต้นรันระบบ
Backend
node server.js

Frontend
รันผ่าน VSCode LiveServer หรือเปิดไฟล์ HTML ตรง ๆ ได้

🧱 รายละเอียด Backend
✓ server.js
ตั้งค่า CORS
Helmet (CSP) ปรับให้รองรับ LiveServer และ Google Maps
Routing /api/...
Static files เช่น /uploads, /image, /icon_category

✓ db/pool.js
เชื่อมต่อ MySQL จาก .env

✓ Middleware
verifyToken → ตรวจสอบ JWT
checkRole → ตรวจสอบ role เช่น SUPER_ADMIN
errorHandler → จัดการ error ทั่วระบบ

✓ Upload (Formidable)
รองรับรูปภาพทั้ง Event / Animal / Locations

🔌 รายละเอียด API
API ภายใต้ prefix:
/api

ตัวอย่าง API สำคัญ:
Locations
GET    /api/locations
GET    /api/locations/:id
PATCH  /api/locations/:id
DELETE /api/locations/:id
PATCH  /api/locations/:id/availability

Events
GET    /api/events
POST   /api/events
PATCH  /api/events/:id
DELETE /api/events/:id

Animals
GET    /api/animals
POST   /api/animals
PATCH  /api/animals/:id
DELETE /api/animals/:id

Visits
GET   /api/visits/stats
PATCH /api/visits/track

🖥 รายละเอียด Frontend (Admin)
✓ translator.js (Admin)
โหลด JSON จาก /frontend/admin/translator/en.json
อัปเดต DOM ทั้งหน้า
รองรับ:
data-i18n
data-i18n-placeholder
data-i18n-title
data-i18n-value

✓ ส่วนประกอบหลัก
Header แบบ role-based
Locations management
Events management
Animals management
Feedback modal
Modal system (location-create, edit, delete)

🗺 รายละเอียด Frontend (User)
ใช้ map.html พร้อมระบบ:
Google Maps Advanced Marker
Smooth panTo
Marker เงา + ไอคอนตาม category
Event Badge
Popup card
Slide panel รายละเอียด
Filter: category, availability, search
ปุ่มดูตำแหน่งปัจจุบัน
Translator (ภาษา EN/TH)

📍 ระบบ Marker และไอคอน
✓ ฟีเจอร์
สีแตกต่างตามสถานะ
Unavailable → เทา
มีอีเวนต์ → แดง
Animal → icon จาก species
Category → icon จาก category

✓ Special Marker Behavior
Shadow
Click → เปิด popup
Popup → เปิด card รายละเอียด

🌐 ระบบแปลภาษา (Translator)
มี 2 ตัวแยกกัน:
Admin
/frontend/admin/translator/
User
/frontend/user/translator/

คุณสมบัติ:
โหลด JSON ตามภาษา
อัปเดต DOM อัตโนมัติ
Broadcast language change ระหว่างแท็บ
รองรับ placeholders เช่น {name}

🚀 การติดตั้งใน Production
ทำดังนี้:
ตั้งค่า .env ให้ครบ (Maps Key / DB)
ตั้งค่า static files ใน server.js
ใช้ NGINX เสิร์ฟ frontend / Reverse Proxy backend
เปิด HTTPS
จำกัดขนาดอัปโหลดใน Formidable
ปิด CSP dev mode