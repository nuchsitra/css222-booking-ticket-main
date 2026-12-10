<!--
  หน้าโครงสร้างโปรเจกต์ (#/about)
  1. เว็บทำงานยังไง (ชั้นต่างๆ)  2. โครงสร้างไฟล์  3. Prompt ที่ใช้สั่ง AI ช่วยเขียน
  (เนื้อหาเป็นข้อความคงที่ทั้งหมด แก้ได้ที่ array ด้านล่าง)
-->
<script setup>
const TECH = ['Vue 3', 'Vite', 'Node.js', 'MySQL 8']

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
]
</script>

<template>
  <div class="flow-page about-page">
    <a href="#/" class="flow-back">← กลับหน้าเว็บ</a>
    <header class="flow-hero">
      <h1 class="display">โครงสร้างโปรเจกต์ ✦</h1>
      <p>เว็บนี้ทำงานยังไง แต่ละไฟล์ทำอะไร และใช้ prompt อะไรบ้าง</p>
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

    <!-- ========== 2. โครงสร้างไฟล์ ========== -->
    <section class="card">
      <h2>2. โครงสร้างไฟล์</h2>
      <div v-for="g in FILES" :key="g.group" class="file-group">
        <h3>{{ g.group }}</h3>
        <div v-for="[path, job] in g.items" :key="path" class="file-row">
          <code>{{ path }}</code>
          <span>{{ job }}</span>
        </div>
      </div>
    </section>

    <!-- ========== 3. Prompt ========== -->
    <section class="card">
      <h2>3. Prompt ที่ใช้</h2>
      <p class="muted">ใช้ AI ช่วยเขียนโค้ด โดยสั่งตามการออกแบบฐานข้อมูลของกลุ่ม</p>
      <ol class="prompts">
        <li v-for="p in PROMPTS" :key="p">{{ p }}</li>
      </ol>
    </section>

  </div>
</template>
