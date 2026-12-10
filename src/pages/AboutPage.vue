<!--
  หน้าโครงสร้างโปรเจกต์ (#/about)
  1. เว็บทำงานยังไง  2. ต่อฐานข้อมูลยังไง  3. ใช้คำสั่ง SQL ยังไง
  4. ถาม-ตอบเรื่องฐานข้อมูล  5. โครงสร้างไฟล์  6. Prompt ที่ใช้สั่ง AI ช่วยเขียน
  (เนื้อหาเป็นข้อความคงที่ทั้งหมด แก้ได้ที่ตัวแปรด้านล่าง)
-->
<script setup>
const TECH = ['Vue 3', 'Vite', 'Node.js', 'mysql2', 'MySQL 8']

// ---------- 2. ต่อฐานข้อมูลยังไง (อยู่ใน server.js) ----------
// เทียบกับร้านอาหาร ให้คนไม่มีพื้นฐานเข้าใจง่าย
const RESTAURANT = [
  { icon: '🙋', who: 'ลูกค้า', is: 'หน้าเว็บ', job: 'กดปุ่ม = สั่งอาหาร' },
  { icon: '📋', who: 'เมนู', is: 'queries.js', job: 'รายการ SQL ทุกคำสั่งที่สั่งได้' },
  { icon: '🧑‍🍳', who: 'พนักงานเสิร์ฟ', is: 'server.js', job: 'รับออร์เดอร์ไปส่งครัว แล้วยกผลกลับมา' },
  { icon: '🍳', who: 'ครัว', is: 'MySQL', job: 'ทำจริง (รัน SQL) และเก็บของ (ข้อมูล)' },
]

const CONNECT_STEPS = [
  {
    title: 'บอกว่า MySQL อยู่ที่ไหน ใช้ชื่อผู้ใช้และรหัสผ่านอะไร',
    explain: 'localhost = เครื่องนี้เอง · root = ชื่อผู้ใช้ MySQL · รหัสผ่านอ่านจากไฟล์ mysql-password.txt (ไม่ได้เขียนไว้ในโค้ด จะได้ไม่หลุดขึ้น GitHub)',
    code: "const MYSQL = { host: 'localhost', user: 'root', password }\nconst DATABASE = 'concert_ticket'",
  },
  {
    title: 'เปิดครั้งแรก: สร้างฐานข้อมูล + ตาราง + ข้อมูลตัวอย่างให้เอง',
    explain: 'ถ้ายังไม่มีฐานข้อมูลชื่อ concert_ticket จะสร้างให้ และถ้ายังไม่มีตาราง จะรันไฟล์ schema.sql (สร้าง 7 ตาราง) → seed.sql และ sample.sql (ใส่ข้อมูลตัวอย่าง) · เปิดครั้งต่อไปข้อมูลเดิมยังอยู่ ไม่สร้างซ้ำ',
    code: 'CREATE DATABASE IF NOT EXISTS concert_ticket;\n-- ถ้ายังไม่มีตาราง → รัน schema.sql, seed.sql, sample.sql',
  },
  {
    title: 'เปิดสายเชื่อมต่อกับ MySQL ไว้ 1 สาย',
    explain: 'ใช้ตัวช่วยชื่อ mysql2 (ทำให้ Node.js คุยกับ MySQL ได้) · ใช้สายเดียว เพื่อให้ BEGIN … COMMIT ของ Transaction อยู่ในสายเดียวกันเสมอ',
    code: "const db = mysql.createPool({ ...MYSQL, database: 'concert_ticket', connectionLimit: 1 })",
  },
  {
    title: 'รอรับ SQL จากหน้าเว็บ → ส่งให้ MySQL รัน → ส่งผลกลับ',
    explain: 'หน้าเว็บส่ง SQL + ค่าที่จะเติมใน ? มาที่ /api/sql · ถ้าเป็น SELECT ส่งแถวข้อมูลกลับ · ถ้าเป็น INSERT / UPDATE / DELETE ส่งจำนวนแถวที่เปลี่ยนกลับ',
    code: 'const [result, fields] = await db.query(sql, params)   // ← บรรทัดนี้คือ MySQL รัน SQL จริง',
  },
]

// ---------- 3. ใช้คำสั่ง SQL ยังไง (db.js) ----------
const FUNCTIONS = [
  { name: "await select('ชื่อคำสั่ง', [ค่า])", use: 'SELECT (อ่านข้อมูล)', get: 'รายการแถว เช่น [{ Name: "สมใจ" }]' },
  { name: "await change('ชื่อคำสั่ง', [ค่า])", use: 'INSERT / UPDATE / DELETE (เขียนข้อมูล)', get: '{ newId: id ที่เพิ่งเพิ่ม, changed: จำนวนแถวที่เปลี่ยน }' },
  { name: 'await transaction(async () => { ... })', use: 'หลายคำสั่งเป็นชุดเดียว', get: 'ครบทุกคำสั่ง → COMMIT · พังกลางทาง → ROLLBACK ทั้งชุด' },
]

// ตัวอย่างเต็ม: เข้าสู่ระบบ
const LOGIN_QUERY = `login: {
  type: 'SELECT',
  tables: ['Customer'],
  explain: 'หาลูกค้าที่ Username และ Password ตรงกัน',
  sql: \`SELECT Customer_ID, Name, Username
FROM Customer
WHERE Username = ? AND Password = ?;\`,
}`
const LOGIN_CALL = "const found = await select('login', [username, password])\nif (found.length === 0) → 'Username หรือ Password ไม่ถูกต้อง'\nelse → ล็อกอินสำเร็จ"
const LOGIN_REAL = "SELECT Customer_ID, Name, Username\nFROM Customer\nWHERE Username = 'demo' AND Password = '1234';"
const LOGIN_RESULT = '[{ Customer_ID: 1, Name: "สมใจ รักดนตรี", Username: "demo" }]'

const NEW_QUERY_STEPS = [
  'เพิ่มคำสั่งใน src/queries.js เช่น countCustomers: { type: \'SELECT\', tables: [\'Customer\'], explain: \'นับลูกค้า\', sql: `SELECT COUNT(*) AS n FROM Customer;` }',
  "เรียกในหน้าเว็บ: const rows = await select('countCustomers') แล้วใช้ค่า rows[0].n",
  'ดับเบิลคลิก start.bat เพื่อสร้างหน้าเว็บใหม่',
]

// ---------- 4. ถาม-ตอบเรื่องฐานข้อมูล ----------
const FAQ = [
  { group: 'ระบบโดยรวม', items: [
    ['ใช้ฐานข้อมูลอะไร เก็บข้อมูลไว้ที่ไหน',
      'MySQL 8 ที่ติดตั้งในเครื่องนี้ ฐานข้อมูลชื่อ concert_ticket มี 7 ตาราง ปิดเว็บหรือปิดเครื่อง ข้อมูลก็ยังอยู่ เปิดดูตารางจริงได้ใน MySQL Workbench'],
    ['เว็บต่อกับฐานข้อมูลยังไง',
      'หน้าเว็บส่ง SQL ไปที่ server.js → server.js ใช้ตัวช่วยชื่อ mysql2 ต่อเข้า MySQL ที่ localhost ด้วยผู้ใช้ root → MySQL รันแล้วส่งผลกลับมาทางเดิม (ดูหัวข้อ 2)'],
    ['ทำไมหน้าเว็บไม่ต่อ MySQL ตรงๆ ต้องมี server.js ทำไม',
      'เบราว์เซอร์ต่อ MySQL ตรงๆ ไม่ได้ และถึงทำได้ก็ต้องเอารหัสผ่าน MySQL ไปใส่ในหน้าเว็บ ใครเปิดเว็บก็เห็น จึงต้องมีตัวกลาง (server.js) ที่ถือรหัสผ่านไว้ฝั่งเครื่องเรา'],
    ['SQL เขียนไว้ที่ไหน',
      'ทุกคำสั่งอยู่ใน src/queries.js ไฟล์เดียว ทั้งหน้าเว็บและหน้าเส้นทางข้อมูลอ่านจากไฟล์นี้ SQL ที่โชว์ในหน้าเส้นทางข้อมูลจึงเป็น SQL ที่รันจริงเสมอ'],
    ['เปิดเว็บยังไง',
      'เซิร์ฟเวอร์เปิดเองตอนเปิดเครื่อง (เบื้องหลัง) แค่เข้า http://localhost:3000 หรือกดไอคอน Concert Ticket บนเดสก์ท็อป · ถ้ายังไม่เปิด ดับเบิลคลิก start.bat'],
  ] },
  { group: 'ตารางและความสัมพันธ์', items: [
    ['มีกี่ตาราง เชื่อมกันยังไง',
      '7 ตาราง: Customer, Concert, Artists, Concert_Artists, Booking, Seat, Payment เชื่อมกันด้วย FOREIGN KEY แบบ 1:N เช่น ลูกค้า 1 คนมีได้หลายการจอง (Customer → Booking ผ่าน Customer_ID) ดูแผนภาพได้ในหน้าเส้นทางข้อมูล'],
    ['Concert_Artists คืออะไร',
      'ตารางเชื่อม (M:N) เพราะคอนเสิร์ต 1 งานมีได้หลายศิลปิน และศิลปิน 1 คนเล่นได้หลายคอนเสิร์ต จึงแยกเป็นตารางที่เก็บคู่ (Concert_ID, Artists_ID) โดยคู่นี้เป็น PRIMARY KEY ห้ามซ้ำ'],
    ['ทำไม Seat มี Concert_ID เพิ่มจากในสไลด์',
      'ถ้าไม่มี ที่นั่ง VIP-1 จะมีแถวเดียวทั้งระบบ ขายได้แค่คอนเสิร์ตเดียว จึงเพิ่ม Concert_ID ให้แต่ละคอนเสิร์ตมีที่นั่งของตัวเอง PRIMARY KEY ของ Seat คือ (Concert_ID, Zone, Seat_No)'],
    ['โซนเก็บไว้ตารางไหน',
      'ไม่มีตารางโซนแยก ใช้คอลัมน์ Zone ใน Seat ที่นั่งที่มี Zone เดียวกัน = โซนเดียวกัน แต่ละคอนเสิร์ตจึงมีโซนและราคาต่างกันได้'],
    ['ราคาเริ่มต้น / จำนวนที่นั่งว่าง ได้มาจากไหน',
      'ไม่ได้เก็บเป็นคอลัมน์ แต่คำนวณจากตาราง Seat ทุกครั้งด้วย MIN(Price) และ SUM(Status = \'Available\') กับ GROUP BY ตัวเลขจึงตรงกับข้อมูลจริงเสมอ'],
    ['บัญชี admin อยู่ตารางไหน',
      'ไม่อยู่ในฐานข้อมูล เพราะ Relation Schema ในสไลด์ไม่มีตาราง Admin จึงกำหนดบัญชีไว้ในโค้ด (src/session.js)'],
  ] },
  { group: 'การจองและความถูกต้องของข้อมูล', items: [
    ['ถ้า 2 คนกดจองที่นั่งเดียวกันพร้อมกัน',
      'คำสั่งจองคือ UPDATE Seat ... WHERE ... AND Status = \'Available\' คนแรกแก้ได้ 1 แถว (ได้ที่นั่ง) คนที่สองแก้ได้ 0 แถว เพราะสถานะไม่ใช่ Available แล้ว ระบบจึงแจ้งว่าที่นั่งถูกจองไปแล้ว และ ROLLBACK การจองของคนที่สอง'],
    ['Transaction คืออะไร ใช้ตรงไหน',
      'คือการทำหลายคำสั่งเป็นชุดเดียว: BEGIN → คำสั่งต่างๆ → COMMIT ถ้าพังกลางทางจะ ROLLBACK ย้อนกลับทั้งชุด ข้อมูลไม่ค้างครึ่งๆ กลางๆ ใช้ตอนจอง ชำระเงิน ยกเลิก และเพิ่ม/แก้/ลบคอนเสิร์ต'],
    ['ยกเลิกการจองแล้วข้อมูลหายไหม',
      'ไม่ลบ แค่เปลี่ยน Booking_Status เป็น Cancelled เก็บไว้เป็นประวัติ แล้วคืนที่นั่ง (Booking_ID เป็น NULL, Status กลับเป็น Available) ให้คนอื่นจองต่อได้'],
    ['ลบคอนเสิร์ตยังไง ทำไมต้องลบตามลำดับ',
      'ต้องลบตารางลูกก่อน (Seat, Concert_Artists) แล้วค่อยลบ Concert เพราะ FOREIGN KEY ไม่ยอมให้ลบแถวแม่ที่ยังมีแถวลูกชี้อยู่ และถ้าคอนเสิร์ตมีคนจองแล้วจะห้ามลบ'],
    ['FOREIGN KEY / CHECK ทำงานจริงไหม ลองให้ดูได้ไหม',
      'ได้ ไปหน้าเส้นทางข้อมูล → "ลองพิมพ์ SQL เอง" แล้วรัน INSERT INTO Seat (Concert_ID, Zone, Seat_No, Price) VALUES (99, \'X\', 1, 100); → MySQL ไม่ยอม เพราะไม่มีคอนเสิร์ต 99 (foreign key constraint fails) หรือรัน UPDATE Booking SET Booking_Status = \'Hello\' WHERE Booking_ID = 1; → ไม่ยอม เพราะ CHECK กำหนดสถานะไว้แค่ Pending / Paid / Cancelled'],
    ['? ใน SQL คืออะไร ทำไมไม่เอาข้อความมาต่อกันเลย',
      '? คือช่องที่เติมค่าตอนรันจริง (parameter) ค่าที่ผู้ใช้พิมพ์จะถูกมองเป็นข้อความธรรมดาเสมอ กัน SQL Injection เช่น พิมพ์รหัสผ่านเป็น \' OR \'1\'=\'1 ก็ล็อกอินไม่ได้'],
  ] },
  { group: 'อื่นๆ', items: [
    ['รหัสผ่านลูกค้าเก็บยังไง',
      'เก็บตรงๆ เพื่อให้ดูข้อมูลในตารางง่ายสำหรับการพรีเซนต์ งานจริงต้องเข้ารหัสแบบ hash ก่อนเก็บ'],
    ['ชำระเงินตัดเงินจริงไหม',
      'ไม่ เป็นข้อมูลจำลองตามขอบเขตของระบบ แค่บันทึกลงตาราง Payment แล้วเปลี่ยนสถานะเป็น Paid'],
    ['ข้อมูลตัวอย่างมาจากไหน ล้างได้ไหม',
      'มาจาก seed.sql และ sample.sql (ชื่อคอนเสิร์ตและศิลปินเป็นชื่อสมมติ) กดปุ่ม "รีเซ็ตฐานข้อมูล" ท้ายหน้าเส้นทางข้อมูล จะลบตารางแล้วสร้างใหม่พร้อมข้อมูลตัวอย่าง'],
    ['ใช้ AI ช่วยทำไหม',
      'ใช้ AI ช่วยเขียนโค้ด โดยสั่งตามการออกแบบฐานข้อมูลของกลุ่ม ดู prompt ทั้งหมดได้ในหัวข้อสุดท้าย'],
  ] },
]

// ชั้นการทำงาน: บนสุด = ผู้ใช้ → ล่างสุด = ที่เก็บข้อมูล
const LAYERS = [
  { icon: '🖱️', name: 'หน้าเว็บ', file: 'pages/*.vue', job: 'ผู้ใช้กดปุ่ม หน้าเว็บเรียกฟังก์ชันที่เกี่ยวข้อง' },
  { icon: '📜', name: 'คำสั่ง SQL', file: 'queries.js', job: 'เก็บ SQL ทุกคำสั่งไว้ที่เดียว พร้อมคำอธิบายและตารางที่ใช้' },
  { icon: '🔌', name: 'ตัวเชื่อมฐานข้อมูล', file: 'db.js', job: 'select() / change() / transaction() ส่ง SQL พร้อมค่า ? ไปที่ server และจด log' },
  { icon: '🖥️', name: 'เซิร์ฟเวอร์', file: 'server.js', job: 'รับ SQL จากหน้าเว็บ ส่งต่อให้ MySQL แล้วส่งผลกลับ' },
  { icon: '🗄️', name: 'MySQL', file: 'concert_ticket', job: 'รัน SQL จริง ตรวจ PRIMARY KEY / FOREIGN KEY / CHECK และเก็บข้อมูลถาวร' },
]

// ตัวอย่าง: กด "จองที่นั่ง" 2 ที่ เกิดอะไรขึ้นบ้าง
const EXAMPLE = [
  'ConcertPage.vue → ฟังก์ชัน book() ถูกเรียก',
  'db.js → server.js → MySQL: BEGIN',
  "queries.js → addBooking: INSERT INTO Booking ... (ได้ Booking_ID ใหม่, สถานะ Pending)",
  "queries.js → reserveSeat ×2: UPDATE Seat SET Booking_ID = ?, Status = 'Reserved' WHERE ... AND Status = 'Available'",
  'ถ้าแก้ได้ 0 แถว (มีคนจองตัดหน้า) → ROLLBACK ทั้งชุด / ถ้าครบ → COMMIT',
  'ข้อมูลถูกเก็บใน MySQL แล้วพาไปหน้าชำระเงิน',
]

const FILES = [
  { group: 'ฐานข้อมูล', items: [
    ['src/sql/schema.sql', 'CREATE TABLE ทั้ง 7 ตาราง + PK, FK, CHECK, DEFAULT'],
    ['src/sql/seed.sql', 'ข้อมูลตั้งต้น: คอนเสิร์ต, ศิลปิน, สร้างที่นั่งด้วย WITH RECURSIVE'],
    ['src/sql/sample.sql', 'ข้อมูลตัวอย่างเพิ่มเติม (ลบได้)'],
    ['src/queries.js', '⭐ SQL ทุกคำสั่ง + เส้นทางการใช้งาน + ตำแหน่งตารางบนแผนภาพ'],
    ['src/db.js', 'ส่ง SQL ไปที่ server, Transaction, จด log'],
    ['server.js', 'เซิร์ฟเวอร์: ส่งหน้าเว็บ + รัน SQL ใน MySQL + สร้างฐานข้อมูลครั้งแรก'],
  ] },
  { group: 'หน้าเว็บ', items: [
    ['src/pages/HomePage.vue', 'หน้าแรก + ค้นหา'],
    ['src/pages/ConcertPage.vue', 'รายละเอียดคอนเสิร์ต + ผังที่นั่ง + จอง'],
    ['src/pages/PaymentPage.vue', 'ชำระเงิน + E-Ticket'],
    ['src/pages/MyTicketsPage.vue', 'บัตรของฉัน + ยกเลิก'],
    ['src/pages/LoginPage.vue / RegisterPage.vue', 'เข้าสู่ระบบ / สมัครสมาชิก'],
    ['src/pages/ProfilePage.vue', 'ข้อมูลส่วนตัว + เปลี่ยนรหัสผ่าน'],
    ['src/pages/AdminPage.vue', 'จัดการระบบ: แดชบอร์ด, คอนเสิร์ต, โซนและที่นั่ง, ศิลปิน, การจอง (ยกเลิกที่ค้างจ่ายได้)'],
    ['src/pages/FlowPage.vue', 'เส้นทางข้อมูล'],
    ['src/pages/AboutPage.vue', 'หน้านี้'],
  ] },
  { group: 'ชิ้นส่วน / ตั้งค่า', items: [
    ['src/components/SchemaDiagram.vue', 'วาดแผนภาพตาราง + เส้น 1:N'],
    ['src/components/SeatMap.vue', 'ผังที่นั่งแยกโซน'],
    ['src/components/*.vue', 'ชิ้นส่วนย่อยอื่น: หัวเว็บ, โปสเตอร์, ตารางผลลัพธ์, ขั้น SQL'],
    ['src/App.vue / router.js', 'เลือกหน้าตาม URL (#/concert/1, #/flow, ...)'],
    ['src/session.js', 'ผู้ใช้ที่ล็อกอินอยู่ + บัญชี admin'],
    ['src/style.css', 'ธีมตามสไลด์'],
    ['vite.config.js', 'build เป็นไฟล์เดียว → demo/index.html'],
    ['start.bat', 'ดับเบิลคลิกเพื่อเปิดเว็บ'],
  ] },
]

// Prompt ที่ใช้สั่ง AI ช่วยเขียนโค้ด (เรียงตามลำดับ)
const PROMPTS = [
  'โปรเจคนี้จะทำเป็นงานพรีเซน database ง่ายๆ โดยให้มีหน้าเว็บจริงที่เห็นปกติ กับอีกหน้าที่บอกว่าแต่ละอย่าง db ทำอะไร เรียกอะไร เก็บลงตารางไหน อยากให้อ่านโค้ดง่ายสำหรับมือใหม่ ลงของไม่เยอะ ใช้ vite ได้ เครื่องที่จะไปพรีเป็น windows ของคนที่ไม่ใช่ dev เลยอยากให้ไม่ต้องลงอะไร เปิดแล้วทำ demo ได้เลย',
  'ใช้ vue ดีกว่าไหม แยกแต่ละหน้าเป็นไฟล์ น่าจะอ่านง่ายกว่าเขียน js ล้วน',
  'ใช้ db อันที่เพิ่มให้ใน pdf ทำเว็บแบบ thaiticketmajor หน้าดูเส้นทางดาต้าเบสลองทำให้ดูง่ายและสวยกว่านี้ เน้นว่าเชื่อมโยงและใช้งานกันยังไง ธีมตาม pdf เลยก็ได้',
  'seat ไม่มี concert_id แล้วจะรู้ได้ไงว่าที่นั่งเป็นของคอนเสิร์ตไหน ต้องเพิ่มไหม',
  'ตอนจองถ้ามีคนกดที่นั่งเดียวกันต้องจองไม่ได้ แล้วถ้าสร้าง booking ไปแล้วแต่จองที่นั่งไม่ครบ ให้ยกเลิกทั้งหมด อย่าให้ข้อมูลค้างครึ่งๆ',
  'ยกเลิกการจองไม่ต้องลบ booking ทิ้ง เปลี่ยนสถานะเป็น cancelled เก็บไว้เป็นประวัติ แล้วคืนที่นั่งให้คนอื่นจองต่อได้',
  'เพิ่ม admin ไว้จัดการก็ได้ schema เราไม่มีตาราง admin ไม่ต้องเพิ่ม ใส่บัญชีไว้ในโค้ดพอ',
  'หน้าเว็บอยากให้เหมือนทำงานจริงไปเลยไม่ต้องใส่ข้อความบอก',
  'ขออีกหน้าที่เป็นโครงสร้างโปรเจคนี้',
  'เปลี่ยนเป็นเอาขึ้น firebase hosting แทน จะได้เปิดจากลิงก์ได้เลย ไม่ต้องเอาไฟล์ไปลงเครื่อง',
  'โซนกับที่นั่งให้ admin เพิ่มเองได้ แต่ละงานโซนไม่เหมือนกัน ไม่ต้องทำตารางโซนเพิ่ม ใช้ zone ใน seat ได้อยู่แล้ว โซนที่มีคนจองแล้วห้ามแก้ราคาหรือลบ ยอดเงินจะได้ไม่เพี้ยน',
  'admin แก้ศิลปินของคอนเสิร์ตที่สร้างไปแล้วได้ด้วย',
  'ที่นั่งที่จองแล้วไม่จ่ายจะค้างไปตลอด ให้ admin ยกเลิกการจองที่ค้างจ่ายได้ ที่นั่งจะได้กลับมาว่าง',
  'ลูกค้าแก้ข้อมูลส่วนตัวกับเปลี่ยนรหัสผ่านได้ แต่ username ห้ามแก้เพราะใช้ล็อกอิน',
  'เปลี่ยนมาใช้ MySQL ในเครื่องแทน จะได้เปิดดูข้อมูลใน Workbench ได้ เอาแบบง่ายที่สุด',
  'ให้เว็บเปิดเองตอนเปิดเครื่อง ไม่ต้องกดเปิดทุกครั้ง',
  'เพิ่มในหน้านี้ว่าต่อ db ยังไง ใช้คำสั่งยังไง ให้คนไม่ใช่สาย dev อ่านแล้วเข้าใจ',
]
</script>

<template>
  <div class="flow-page about-page">
    <a href="#/" class="flow-back">← กลับหน้าเว็บ</a>
    <header class="flow-hero">
      <h1 class="display">โครงสร้างโปรเจกต์ ✦</h1>
      <p>เว็บนี้ทำงานยังไง ต่อฐานข้อมูลยังไง ใช้คำสั่ง SQL ยังไง แต่ละไฟล์ทำอะไร และใช้ prompt อะไรบ้าง</p>
      <div class="chips center-chips">
        <span v-for="t in TECH" :key="t" class="chip">{{ t }}</span>
      </div>
    </header>

    <!-- ========== 1. ทำงานยังไง ========== -->
    <section class="card">
      <h2>1. เว็บทำงานยังไง</h2>
      <p class="muted">server.js ส่งหน้าเว็บให้เบราว์เซอร์ · ข้อมูลเก็บใน MySQL ในเครื่อง · ข้อมูลวิ่งจากบนลงล่าง</p>
      <div class="layers">
        <template v-for="(layer, i) in LAYERS" :key="layer.name">
          <div v-if="i > 0" class="layer-arrow">▼</div>
          <div class="layer">
            <span class="layer-icon">{{ layer.icon }}</span>
            <div>
              <b>{{ layer.name }}</b> <code>{{ layer.file }}</code>
              <p class="muted small">{{ layer.job }}</p>
            </div>
          </div>
        </template>
      </div>

      <h3>ตัวอย่าง: กด "จองที่นั่ง" 2 ที่</h3>
      <ol class="example">
        <li v-for="step in EXAMPLE" :key="step">{{ step }}</li>
      </ol>
    </section>

    <!-- ========== 2. ต่อฐานข้อมูลยังไง ========== -->
    <section class="card">
      <h2>2. ต่อฐานข้อมูลยังไง</h2>
      <p class="muted">เทียบง่ายๆ เหมือนร้านอาหาร</p>
      <div class="restaurant">
        <div v-for="r in RESTAURANT" :key="r.who" class="restaurant-item">
          <span class="layer-icon">{{ r.icon }}</span>
          <b>{{ r.who }}</b>
          <span>= <code>{{ r.is }}</code></span>
          <small class="muted">{{ r.job }}</small>
        </div>
      </div>

      <h3>การต่อเกิดใน server.js มี 4 ขั้น</h3>
      <ol class="explain-steps">
        <li v-for="s in CONNECT_STEPS" :key="s.title">
          <b>{{ s.title }}</b>
          <p class="muted small">{{ s.explain }}</p>
          <pre>{{ s.code }}</pre>
        </li>
      </ol>
    </section>

    <!-- ========== 3. ใช้คำสั่ง SQL ยังไง ========== -->
    <section class="card">
      <h2>3. ใช้คำสั่ง SQL ยังไง</h2>
      <p class="muted">หน้าเว็บไม่ได้เขียน SQL เอง แต่เรียกใช้ "ชื่อคำสั่ง" จาก queries.js ผ่าน 3 ฟังก์ชันใน db.js</p>
      <table class="data-table">
        <thead><tr><th>เรียกแบบนี้</th><th>ใช้กับ</th><th>ได้อะไรกลับมา</th></tr></thead>
        <tbody>
          <tr v-for="f in FUNCTIONS" :key="f.name">
            <td><code>{{ f.name }}</code></td>
            <td>{{ f.use }}</td>
            <td>{{ f.get }}</td>
          </tr>
        </tbody>
      </table>
      <p class="note">
        <b>?</b> = ช่องว่างใน SQL ค่าใน <code>[ ]</code> จะถูกเติมลงไปตามลำดับ ตัวแรกลง ? ตัวแรก ตัวที่สองลง ? ตัวที่สอง ·
        <b>await</b> = รอให้ฐานข้อมูลตอบกลับก่อน ค่อยทำบรรทัดถัดไป
      </p>

      <h3>ตัวอย่างเต็ม: กด "เข้าสู่ระบบ" ด้วย demo / 1234</h3>
      <ol class="explain-steps">
        <li><b>คำสั่งที่เขียนไว้ใน queries.js</b><pre>{{ LOGIN_QUERY }}</pre></li>
        <li><b>หน้าเข้าสู่ระบบ (LoginPage.vue) เรียกใช้</b><pre>{{ LOGIN_CALL }}</pre></li>
        <li><b>SQL ที่ MySQL รันจริง (เติมค่าลง ? แล้ว)</b><pre>{{ LOGIN_REAL }}</pre></li>
        <li><b>ผลที่ได้กลับมา</b> — เจอ 1 แถว = ล็อกอินสำเร็จ<pre>{{ LOGIN_RESULT }}</pre></li>
      </ol>

      <h3>อยากเพิ่มคำสั่งใหม่</h3>
      <ol class="example">
        <li v-for="s in NEW_QUERY_STEPS" :key="s">{{ s }}</li>
      </ol>
      <p class="muted small">💡 อยากเห็นว่าแต่ละปุ่มรัน SQL อะไร → <a href="#/flow">หน้าเส้นทางข้อมูล</a></p>
    </section>

    <!-- ========== 4. ถาม-ตอบเรื่องฐานข้อมูล ========== -->
    <section class="card">
      <h2>4. ถาม-ตอบเรื่องฐานข้อมูล</h2>
      <p class="muted">กดที่คำถามเพื่อดูคำตอบ</p>
      <div v-for="g in FAQ" :key="g.group" class="faq">
        <h3>{{ g.group }}</h3>
        <details v-for="[q, a] in g.items" :key="q">
          <summary>{{ q }}</summary>
          <p>{{ a }}</p>
        </details>
      </div>
    </section>

    <!-- ========== 5. โครงสร้างไฟล์ ========== -->
    <section class="card">
      <h2>5. โครงสร้างไฟล์</h2>
      <div v-for="g in FILES" :key="g.group" class="file-group">
        <h3>{{ g.group }}</h3>
        <div v-for="[path, job] in g.items" :key="path" class="file-row">
          <code>{{ path }}</code>
          <span>{{ job }}</span>
        </div>
      </div>
    </section>

    <!-- ========== 6. Prompt ========== -->
    <section class="card">
      <h2>6. Prompt ที่ใช้</h2>
      <p class="muted">ใช้ AI ช่วยเขียนโค้ด โดยสั่งตามการออกแบบฐานข้อมูลของกลุ่ม</p>
      <ol class="prompts">
        <li v-for="p in PROMPTS" :key="p">{{ p }}</li>
      </ol>
    </section>

  </div>
</template>
