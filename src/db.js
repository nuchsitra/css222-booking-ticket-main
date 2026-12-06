// =========================================================
//  ตัวเชื่อมฐานข้อมูล
//
//  ใช้ SQLite (ผ่าน sql.js) ที่ทำงานในเบราว์เซอร์ได้เลย ไม่ต้องมี server
//  ข้อมูลถูกเซฟลง localStorage ของเบราว์เซอร์ → ปิดเปิดเว็บใหม่ ข้อมูลยังอยู่
// =========================================================

import { reactive, ref } from 'vue'
import initSqlJs from 'sql.js/dist/sql-wasm-inline.js'
import schemaSql from './sql/schema.sql?raw'
import seedSql from './sql/seed.sql?raw'
import sampleSql from './sql/sample.sql?raw' // ข้อมูลตัวอย่างเพิ่มเติม (ลบได้)
import { queries } from './queries.js'

const STORAGE_KEY = 'concert-ticket-db-v2' // เปลี่ยนเลขเมื่อแก้ข้อมูลตั้งต้น → ทุกเครื่องโหลดข้อมูลใหม่

let db = null
let inTransaction = false
let currentAction = { key: null, run: 0 }

// ประวัติ SQL ที่รันล่าสุด (หน้าเส้นทางข้อมูลเอาไปแสดง และอัปเดตเองอัตโนมัติ)
export const sqlLog = reactive([])

// เพิ่มขึ้นทุกครั้งที่ข้อมูลเปลี่ยน → หน้าที่โชว์ข้อมูลตารางรู้ว่าต้องโหลดใหม่
export const dbVersion = ref(0)

// ---------- เปิดฐานข้อมูล ----------
export async function openDatabase() {
  const SQL = await initSqlJs()
  const saved = localStorage.getItem(STORAGE_KEY)

  if (saved) {
    db = new SQL.Database(base64ToBytes(saved)) // เคยเปิดแล้ว → โหลดข้อมูลเดิม
  } else {
    db = new SQL.Database() // ครั้งแรก → สร้างตาราง + ใส่ข้อมูลตัวอย่าง
    db.exec(schemaSql)
    db.exec(seedSql)
    db.exec(sampleSql) // ข้อมูลตัวอย่างเพิ่มเติม (ลบได้)
    saveToBrowser()
  }
  db.exec('PRAGMA foreign_keys = ON;') // บังคับให้ FOREIGN KEY ทำงาน
}

// ลบข้อมูลทั้งหมด แล้วเริ่มใหม่จากข้อมูลตัวอย่าง
export function resetDatabase() {
  localStorage.clear()
  location.hash = '#/'
  location.reload()
}

// บอกว่า SQL ที่จะรันต่อจากนี้ เกิดจากการกระทำอะไร (key ตาม journey ใน queries.js)
export function startAction(key) {
  currentAction = { key, run: currentAction.run + 1 }
}

// ---------- รันคำสั่งจาก queries.js ----------

// ใช้กับ SELECT → ได้ array ของ object เช่น [{ Concert_Name: '...' }, ...]
export function select(queryName, params = []) {
  const sql = queries[queryName].sql
  const stmt = db.prepare(sql)
  stmt.bind(params)

  const rows = []
  while (stmt.step()) rows.push(stmt.getAsObject())
  stmt.free()

  addLog(queryName, sql, params, `ได้ ${rows.length} แถว`)
  return rows
}

// ใช้กับ INSERT / UPDATE / DELETE
// → ได้ { newId: id ของแถวที่เพิ่งเพิ่ม, changed: จำนวนแถวที่เปลี่ยน }
export function change(queryName, params = []) {
  const sql = queries[queryName].sql
  db.run(sql, params)

  const changed = db.getRowsModified()
  const newId = db.exec('SELECT last_insert_rowid();')[0].values[0][0]

  addLog(queryName, sql, params, `เปลี่ยน ${changed} แถว`)
  if (!inTransaction) saveToBrowser()
  return { newId, changed }
}

// Transaction = ทำหลายคำสั่งเป็นชุดเดียว
// ถ้าคำสั่งไหนพัง → ROLLBACK ยกเลิกทั้งชุด ข้อมูลไม่ค้างครึ่งๆ กลางๆ
export function transaction(work) {
  db.exec('BEGIN TRANSACTION;')
  addLog('BEGIN', 'BEGIN TRANSACTION;', [], 'เริ่มชุดคำสั่ง')
  inTransaction = true

  try {
    const result = work()
    db.exec('COMMIT;')
    addLog('COMMIT', 'COMMIT;', [], 'บันทึกทั้งชุดสำเร็จ')
    return result
  } catch (error) {
    db.exec('ROLLBACK;')
    addLog('ROLLBACK', 'ROLLBACK;', [], 'ยกเลิกทั้งชุด: ' + error.message)
    throw error
  } finally {
    inTransaction = false
    saveToBrowser()
  }
}

// ---------- ใช้ในหน้าเส้นทางข้อมูล ----------

// รัน SQL อะไรก็ได้ (ช่อง "ลองพิมพ์ SQL เอง") → ได้ [{ columns, values }]
export function runRawSql(sql) {
  startAction('raw')
  const result = db.exec(sql)
  addLog('พิมพ์เอง', sql, [], 'รันจากช่องพิมพ์ SQL')
  saveToBrowser()
  return result
}

// ดูข้อมูลทั้งตาราง (ไม่บันทึกลง log เพราะเป็นแค่การดู)
export function getTableData(tableName) {
  const columns = getColumns(tableName).map((c) => c.name)
  const result = db.exec(`SELECT * FROM ${tableName};`)
  return { columns, rows: result.length ? result[0].values : [] }
}

// คอลัมน์ของตาราง พร้อมบอกว่าเป็น PK / FK ไหม
export function getColumns(tableName) {
  const cols = db.exec(`PRAGMA table_info(${tableName});`)[0].values
  const fkResult = db.exec(`PRAGMA foreign_key_list(${tableName});`)
  const fkColumns = fkResult.length ? fkResult[0].values.map((f) => f[3]) : []

  return cols.map((c) => ({
    name: c[1],
    isPrimaryKey: c[5] > 0,
    isForeignKey: fkColumns.includes(c[1]),
  }))
}

export function countRows(tableName) {
  return db.exec(`SELECT COUNT(*) FROM ${tableName};`)[0].values[0][0]
}

// ---------- ฟังก์ชันช่วย (ไม่ต้องอ่านก็ได้) ----------

function addLog(name, sql, params, result) {
  sqlLog.unshift({
    time: new Date().toLocaleTimeString('th-TH'),
    action: currentAction.key,
    run: currentAction.run,
    name,
    sql,
    params,
    result,
  })
  if (sqlLog.length > 80) sqlLog.pop()
}

function saveToBrowser() {
  localStorage.setItem(STORAGE_KEY, bytesToBase64(db.export()))
  db.exec('PRAGMA foreign_keys = ON;') // export() รีเซ็ตค่านี้ เลยต้องเปิดใหม่
  dbVersion.value++
}

function bytesToBase64(bytes) {
  let text = ''
  for (let i = 0; i < bytes.length; i++) text += String.fromCharCode(bytes[i])
  return btoa(text)
}

function base64ToBytes(base64) {
  const text = atob(base64)
  const bytes = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i)
  return bytes
}
