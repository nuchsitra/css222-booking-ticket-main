// =========================================================
//  ตัวเชื่อมฐานข้อมูล
//
//  หน้าเว็บส่ง SQL ไปที่ server.js → server.js รันใน MySQL ในเครื่อง → ส่งผลกลับมา
//  ข้อมูลเก็บใน MySQL (ฐานข้อมูล concert_ticket) เปิดดูใน MySQL Workbench ได้
//
//  ทุกฟังก์ชันต้องรอผลจาก server → เวลาเรียกต้องใส่ await เช่น
//    const rows = await select('listConcerts')
// =========================================================

import { reactive, ref } from 'vue'
import { queries } from './queries.js'

let currentAction = { key: null, run: 0 }

// ประวัติ SQL ที่รันล่าสุด (หน้าเส้นทางข้อมูลเอาไปแสดง และอัปเดตเองอัตโนมัติ)
export const sqlLog = reactive([])

// เพิ่มขึ้นทุกครั้งที่ข้อมูลเปลี่ยน → หน้าที่โชว์ข้อมูลตารางรู้ว่าต้องโหลดใหม่
export const dbVersion = ref(0)

// ---------- ส่ง SQL ไปรันที่ server.js ----------
async function runOnServer(sql, params = []) {
  const response = await fetch('/api/sql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql, params }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error)
  return data
}

// บอกว่า SQL ที่จะรันต่อจากนี้ เกิดจากการกระทำอะไร (key ตาม journey ใน queries.js)
export function startAction(key) {
  currentAction = { key, run: currentAction.run + 1 }
}

// ---------- รันคำสั่งจาก queries.js ----------

// ใช้กับ SELECT → ได้ array ของ object เช่น [{ Concert_Name: '...' }, ...]
export async function select(queryName, params = []) {
  const sql = queries[queryName].sql
  const { rows } = await runOnServer(sql, params)
  addLog(queryName, sql, params, `ได้ ${rows.length} แถว`)
  return rows
}

// ใช้กับ INSERT / UPDATE / DELETE
// → ได้ { newId: id ของแถวที่เพิ่งเพิ่ม, changed: จำนวนแถวที่เปลี่ยน }
export async function change(queryName, params = []) {
  const sql = queries[queryName].sql
  const { newId, changed } = await runOnServer(sql, params)
  addLog(queryName, sql, params, `เปลี่ยน ${changed} แถว`)
  dbVersion.value++
  return { newId, changed }
}

// Transaction = ทำหลายคำสั่งเป็นชุดเดียว
// ถ้าคำสั่งไหนพัง → ROLLBACK ยกเลิกทั้งชุด ข้อมูลไม่ค้างครึ่งๆ กลางๆ
export async function transaction(work) {
  await runOnServer('BEGIN;')
  addLog('BEGIN', 'BEGIN;', [], 'เริ่มชุดคำสั่ง')

  try {
    const result = await work()
    await runOnServer('COMMIT;')
    addLog('COMMIT', 'COMMIT;', [], 'บันทึกทั้งชุดสำเร็จ')
    return result
  } catch (error) {
    await runOnServer('ROLLBACK;')
    addLog('ROLLBACK', 'ROLLBACK;', [], 'ยกเลิกทั้งชุด: ' + error.message)
    throw error
  } finally {
    dbVersion.value++
  }
}

// ---------- ใช้ในหน้าเส้นทางข้อมูล ----------

// รัน SQL อะไรก็ได้ (ช่อง "ลองพิมพ์ SQL เอง") → ได้ { columns, rows } หรือ { changed }
export async function runRawSql(sql) {
  startAction('raw')
  const result = await runOnServer(sql)
  addLog('พิมพ์เอง', sql, [], 'รันจากช่องพิมพ์ SQL')
  dbVersion.value++
  if (!result.rows) return result
  return { columns: result.columns, rows: result.rows.map((row) => Object.values(row)) }
}

// ดูข้อมูลทั้งตาราง (ไม่บันทึกลง log เพราะเป็นแค่การดู)
export async function getTableData(tableName) {
  const { columns, rows } = await runOnServer(`SELECT * FROM ${tableName};`)
  return { columns, rows: rows.map((row) => Object.values(row)) }
}

// คอลัมน์ของตาราง พร้อมบอกว่าเป็น PK / FK ไหม (ถามจาก information_schema ของ MySQL)
export async function getColumns(tableName) {
  const { rows } = await runOnServer(
    `SELECT c.COLUMN_NAME AS name,
            c.COLUMN_KEY = 'PRI' AS isPrimaryKey,
            EXISTS (SELECT 1 FROM information_schema.KEY_COLUMN_USAGE k
                    WHERE k.TABLE_SCHEMA = c.TABLE_SCHEMA AND k.TABLE_NAME = c.TABLE_NAME
                      AND k.COLUMN_NAME = c.COLUMN_NAME AND k.REFERENCED_TABLE_NAME IS NOT NULL) AS isForeignKey
     FROM information_schema.COLUMNS c
     WHERE c.TABLE_SCHEMA = DATABASE() AND LOWER(c.TABLE_NAME) = LOWER(?)
     ORDER BY c.ORDINAL_POSITION;`,
    [tableName],
  )
  return rows
}

export async function countRows(tableName) {
  const { rows } = await runOnServer(`SELECT COUNT(*) AS n FROM ${tableName};`)
  return rows[0].n
}

// ลบข้อมูลทั้งหมด แล้วเริ่มใหม่จากข้อมูลตัวอย่าง
export async function resetDatabase() {
  await fetch('/api/reset')
  localStorage.clear() // ออกจากระบบด้วย
  location.hash = '#/'
  location.reload()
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
