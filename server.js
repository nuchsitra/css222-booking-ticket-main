// =========================================================
//  เซิร์ฟเวอร์เล็กๆ ทำ 2 อย่าง
//   1) ส่งหน้าเว็บ (demo/index.html) ให้เบราว์เซอร์
//   2) รับ SQL จากหน้าเว็บ → ส่งไปรันใน MySQL ในเครื่อง → ส่งผลลัพธ์กลับ
//
//  เปิดด้วย: ดับเบิลคลิก start.bat
// =========================================================
import http from 'node:http'
import fs from 'node:fs'
import { exec } from 'node:child_process'
import mysql from 'mysql2/promise'

// ⭐ ตั้งค่า MySQL ในเครื่อง
//    รหัสผ่าน root: สร้างไฟล์ mysql-password.txt ข้างๆ ไฟล์นี้ แล้วพิมพ์รหัสผ่านลงไป
//    (ไฟล์นี้ไม่ขึ้น GitHub ถ้าไม่มีไฟล์ = ไม่มีรหัสผ่าน)
const PASSWORD_FILE = 'mysql-password.txt'
const password = fs.existsSync(PASSWORD_FILE) ? fs.readFileSync(PASSWORD_FILE, 'utf8').trim() : ''
const MYSQL = { host: 'localhost', user: 'root', password }
const DATABASE = 'concert_ticket'
const PORT = 3000

// ---------- สร้างฐานข้อมูล + ตาราง + ข้อมูลตัวอย่าง ----------
// รันไฟล์ schema.sql → seed.sql → sample.sql ตามลำดับ
async function createTables() {
  const conn = await mysql.createConnection({ ...MYSQL, database: DATABASE, multipleStatements: true })
  for (const file of ['schema', 'seed', 'sample']) {
    await conn.query(fs.readFileSync(`src/sql/${file}.sql`, 'utf8'))
  }
  await conn.end()
}

// ต่อ MySQL (ตอนเพิ่งเปิดเครื่อง MySQL อาจยังไม่พร้อม → ลองใหม่ทุก 5 วินาที สูงสุด 1 นาที)
let setup
for (let i = 1; !setup; i++) {
  try {
    setup = await mysql.createConnection(MYSQL)
  } catch (error) {
    if (i === 12) {
      console.log('❌ ต่อ MySQL ไม่ได้: ' + error.message)
      console.log('   → เช็กว่า MySQL เปิดอยู่ และรหัสผ่านในไฟล์ mysql-password.txt ถูกต้อง')
      process.exit(1)
    }
    await new Promise((wait) => setTimeout(wait, 5000))
  }
}

// ครั้งแรก: ยังไม่มีฐานข้อมูล → สร้างให้
await setup.query(`CREATE DATABASE IF NOT EXISTS ${DATABASE}`)
const [tables] = await setup.query(`SHOW TABLES FROM ${DATABASE}`)
await setup.end()
if (tables.length === 0) await createTables()

// การเชื่อมต่อ MySQL มีแค่ 1 สาย (connectionLimit: 1)
// → BEGIN / COMMIT / ROLLBACK ที่หน้าเว็บส่งมา อยู่ในสายเดียวกันเสมอ Transaction จึงทำงานถูก
const db = mysql.createPool({
  ...MYSQL,
  database: DATABASE,
  connectionLimit: 1,
  dateStrings: true, // วันที่ส่งกลับเป็นข้อความ เช่น '2027-01-15'
  decimalNumbers: true, // SUM() ส่งกลับเป็นตัวเลข ไม่ใช่ข้อความ
})

// ---------- รับคำขอจากเบราว์เซอร์ ----------
const server = http.createServer(async (req, res) => {
  try {
    // หน้าเว็บส่ง SQL มารัน: { sql, params }
    if (req.url === '/api/sql') {
      const { sql, params } = await readJson(req)
      const [result, fields] = await db.query(sql, params)

      if (Array.isArray(result)) {
        // SELECT → ได้แถวข้อมูล
        sendJson(res, 200, { rows: result, columns: fields.map((f) => f.name) })
      } else {
        // INSERT / UPDATE / DELETE → ได้จำนวนแถวที่เปลี่ยน + id ที่เพิ่งเพิ่ม
        sendJson(res, 200, { changed: result.affectedRows, newId: result.insertId })
      }
      return
    }

    // ปุ่ม "รีเซ็ตฐานข้อมูล": ลบตารางทั้งหมดแล้วสร้างใหม่
    if (req.url === '/api/reset') {
      await createTables()
      sendJson(res, 200, { ok: true })
      return
    }

    // อย่างอื่น → ส่งหน้าเว็บ
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(fs.readFileSync('demo/index.html'))
  } catch (error) {
    sendJson(res, 400, { error: error.message })
  }
})

// node server.js --open = เปิดเบราว์เซอร์ให้ด้วย (start.bat ใช้แบบนี้)
const openBrowser = () => process.argv.includes('--open') && exec(`start http://localhost:${PORT}`)

server.listen(PORT, () => {
  console.log(`เว็บเปิดแล้วที่ http://localhost:${PORT}  (ปิดหน้าต่างนี้ = ปิดเว็บ)`)
  openBrowser()
})

// เซิร์ฟเวอร์เปิดอยู่แล้ว (เช่น เปิดเองตอนเปิดเครื่อง) → แค่เปิดเบราว์เซอร์ แล้วจบ
server.on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error
  console.log('เว็บเปิดอยู่แล้วที่ http://localhost:' + PORT)
  openBrowser()
  process.exit(0)
})

// ---------- ฟังก์ชันช่วย ----------
async function readJson(req) {
  let body = ''
  for await (const chunk of req) body += chunk
  return JSON.parse(body)
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}
