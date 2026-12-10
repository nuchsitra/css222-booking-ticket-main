<!--
  หน้าเส้นทางข้อมูล (ไว้พรีเซนต์)
  เลือก "สิ่งที่ผู้ใช้ทำ" → แผนภาพไฮไลต์ตารางที่ถูกใช้ + บอกว่า SQL ทำอะไรทีละขั้น

  ไฮไลต์ได้ 2 แบบ:
   - journey : ตัวอย่างจาก queries.js (ยังไม่ต้องกดใช้เว็บก็ดูได้)
   - run     : สิ่งที่เพิ่งเกิดขึ้นจริงบนเว็บ (จาก sqlLog พร้อมค่าที่เติมจริง)
-->
<script setup>
import { ref, computed, watch } from 'vue'
import { queries, journey } from '../queries.js'
import { sqlLog, dbVersion, getTableData, runRawSql, resetDatabase } from '../db.js'
import { tableInfo } from '../queries.js'
import SchemaDiagram from '../components/SchemaDiagram.vue'
import SqlStep from '../components/SqlStep.vue'
import ResultTable from '../components/ResultTable.vue'

const TABLES = Object.keys(tableInfo)
const WRITE_TYPES = ['INSERT', 'UPDATE', 'DELETE']

const customerJourney = journey.filter((j) => !j.admin)
const adminJourney = journey.filter((j) => j.admin)

const chosen = ref(null) // { kind: 'journey', key } หรือ { kind: 'run', run }
const showSql = ref(true)
const viewTable = ref('Booking')
const dataCard = ref(null)

// ---------- สิ่งที่เพิ่งเกิดขึ้นจริง: จัดกลุ่ม sqlLog ตามการกด 1 ครั้ง ----------
const runs = computed(() => {
  const groups = []
  for (const entry of sqlLog) {
    let group = groups.find((g) => g.run === entry.run)
    if (!group) {
      group = { run: entry.run, action: entry.action, time: entry.time, entries: [] }
      groups.push(group)
    }
    group.entries.unshift(entry) // เรียงจากเก่าไปใหม่ภายในกลุ่ม
  }
  return groups.slice(0, 8)
})

// ถ้ายังไม่ได้เลือก → โชว์สิ่งที่เพิ่งทำล่าสุด หรือ "จองที่นั่ง"
const selection = computed(() => {
  if (chosen.value) return chosen.value
  if (runs.value.length) return { kind: 'run', run: runs.value[0].run }
  return { kind: 'journey', key: 'book' }
})

function infoOf(actionKey) {
  if (actionKey === 'raw') return { icon: '⌨️', title: 'พิมพ์ SQL เอง', user: 'พิมพ์ SQL ในช่องด้านล่าง' }
  return journey.find((j) => j.key === actionKey) || { icon: '•', title: actionKey, user: '' }
}

// รายละเอียดของสิ่งที่เลือก: หัวข้อ + รายการ SQL ทีละขั้น
const detail = computed(() => {
  const sel = selection.value

  if (sel.kind === 'journey') {
    const item = infoOf(sel.key)
    return {
      ...item,
      live: false,
      steps: item.steps.map((key) => ({ ...queries[key], name: key })),
    }
  }

  const group = runs.value.find((g) => g.run === sel.run)
  if (!group) return { ...infoOf('book'), steps: [] }
  return {
    ...infoOf(group.action),
    live: true,
    time: group.time,
    transaction: group.entries.some((e) => e.name === 'BEGIN'),
    steps: group.entries.map((e) => ({
      name: e.name,
      type: sqlType(e.sql),
      tables: queries[e.name]?.tables || [],
      explain: queries[e.name]?.explain || e.result,
      sql: e.sql,
      params: e.params,
      result: e.result,
    })),
  }
})

// ตารางไหนถูกอ่าน / เขียน → ส่งให้แผนภาพไฮไลต์
const highlight = computed(() => {
  const result = {}
  for (const step of detail.value.steps) {
    for (const t of step.tables) {
      if (WRITE_TYPES.includes(step.type)) result[t] = 'write'
      else if (!result[t]) result[t] = 'read'
    }
  }
  return result
})

// เส้นทาง: ตารางเรียงตามลำดับที่ถูกใช้ เช่น Booking → Seat
const path = computed(() => Object.keys(highlight.value))

// ---------- ข้อมูลในตาราง ----------
// โหลดใหม่ทุกครั้งที่เปลี่ยนตาราง หรือข้อมูลในฐานข้อมูลเปลี่ยน
const tableData = ref({ columns: [], rows: [] })
watch(
  [viewTable, dbVersion],
  async () => (tableData.value = await getTableData(viewTable.value)),
  { immediate: true },
)

function pickTable(name) {
  viewTable.value = name
  dataCard.value.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// ---------- ลองพิมพ์ SQL เอง ----------
const rawSql = ref("SELECT Zone, COUNT(*) AS Seats, SUM(Status = 'Available') AS Available\nFROM Seat\nWHERE Concert_ID = 1\nGROUP BY Zone;")
const rawResult = ref(null)
const rawError = ref('')

async function runSql() {
  try {
    rawResult.value = await runRawSql(rawSql.value)
    rawError.value = ''
  } catch (e) {
    rawResult.value = null
    rawError.value = 'SQL ผิดพลาด: ' + e.message
  }
}

function reset() {
  if (confirm('ลบข้อมูลที่ทดลองทั้งหมดใน MySQL (รวมการล็อกอิน) แล้วเริ่มใหม่?')) resetDatabase()
}

// 'SELECT ...' → 'SELECT', 'WITH RECURSIVE ... INSERT' → 'INSERT'
function sqlType(sql) {
  const first = sql.trim().split(/[\s;]+/)[0].toUpperCase()
  if (first === 'WITH') return sql.toUpperCase().includes('INSERT') ? 'INSERT' : 'SELECT'
  return first
}

function isChosen(kind, value) {
  const sel = selection.value
  return sel.kind === kind && (sel.key === value || sel.run === value)
}
</script>

<template>
  <div class="flow-page">
    <a href="#/" class="flow-back">← กลับหน้าเว็บ</a>
    <header class="flow-hero">
      <h1 class="display">เส้นทางข้อมูล ✦</h1>
      <p>กดเลือกสิ่งที่ผู้ใช้ทำ แล้วดูว่าข้อมูลวิ่งผ่าน<b>ตารางไหน</b> ด้วย<b>คำสั่ง SQL อะไร</b></p>
    </header>

    <!-- ========== 1. เลือกสิ่งที่ผู้ใช้ทำ ========== -->
    <section class="card picker">
      <div class="picker-row">
        <span class="picker-label">👤 ลูกค้า</span>
        <button
          v-for="(j, i) in customerJourney"
          :key="j.key"
          class="pill"
          :class="{ active: isChosen('journey', j.key) }"
          @click="chosen = { kind: 'journey', key: j.key }"
        >
          <small>{{ i + 1 }}</small> {{ j.icon }} {{ j.title }}
        </button>
      </div>
      <div class="picker-row">
        <span class="picker-label">⚙️ Admin</span>
        <button
          v-for="j in adminJourney"
          :key="j.key"
          class="pill admin"
          :class="{ active: isChosen('journey', j.key) }"
          @click="chosen = { kind: 'journey', key: j.key }"
        >
          {{ j.icon }} {{ j.title }}
        </button>
      </div>
      <div class="picker-row">
        <span class="picker-label">⚡ เพิ่งทำจริง</span>
        <span v-if="runs.length === 0" class="muted small">ยังไม่มี ลองไปกดใช้หน้าเว็บก่อน แล้วกลับมาดู</span>
        <button
          v-for="r in runs"
          :key="r.run"
          class="pill live"
          :class="{ active: isChosen('run', r.run) }"
          @click="chosen = { kind: 'run', run: r.run }"
        >
          {{ infoOf(r.action).icon }} {{ infoOf(r.action).title }} <small>{{ r.time }}</small>
        </button>
      </div>
    </section>

    <!-- ========== 2. แผนภาพ ========== -->
    <section class="card">
      <div class="flow-title">
        <div>
          <span v-if="detail.live" class="tag live">⚡ เกิดขึ้นจริง {{ detail.time }}</span>
          <h2>{{ detail.icon }} {{ detail.title }}</h2>
          <p class="muted">👆 {{ detail.user }}</p>
        </div>
        <div class="legend">
          <span><i class="dot read"></i> อ่าน (SELECT)</span>
          <span><i class="dot write"></i> เขียน (INSERT / UPDATE / DELETE)</span>
        </div>
      </div>

      <div class="path">
        <b>เส้นทาง:</b>
        <template v-for="(t, i) in path" :key="t">
          <span v-if="i > 0" class="arrow">→</span>
          <span class="table-chip" :class="highlight[t]">{{ t }}</span>
        </template>
        <span v-if="path.length === 0" class="muted">ไม่ได้ใช้ตารางไหน</span>
      </div>

      <SchemaDiagram :highlight="highlight" :selected="viewTable" @pick="pickTable" />
      <p class="muted small center">💡 กดที่กล่องตาราง เพื่อดูข้อมูลข้างในตาราง</p>
    </section>

    <!-- ========== 3. SQL ทีละขั้น ========== -->
    <section class="card">
      <div class="flow-title">
        <h2>ฐานข้อมูลทำอะไรบ้าง · {{ detail.steps.length }} ขั้น</h2>
        <label class="toggle"><input v-model="showSql" type="checkbox" /> แสดงโค้ด SQL</label>
      </div>
      <p v-if="detail.transaction" class="note">
        🔒 ทำเป็น <b>Transaction</b> (BEGIN … COMMIT) — ถ้าขั้นไหนพัง จะ ROLLBACK ยกเลิกทั้งชุด ข้อมูลไม่ค้างครึ่งๆ กลางๆ
      </p>
      <div class="sql-steps">
        <SqlStep
          v-for="(step, i) in detail.steps"
          :key="i"
          :index="i + 1"
          :type="step.type"
          :tables="step.tables"
          :explain="step.explain"
          :sql="step.sql"
          :params="step.params"
          :result="step.result"
          :show-sql="showSql"
        />
      </div>
    </section>

    <!-- ========== 4. ข้อมูลในตาราง ========== -->
    <section ref="dataCard" class="card">
      <h2>ข้อมูลในตาราง {{ viewTable }} <span class="badge">{{ tableData.rows.length }} แถว</span></h2>
      <p class="muted">{{ tableInfo[viewTable].about }}</p>
      <div class="tabs">
        <button v-for="t in TABLES" :key="t" class="tab" :class="{ active: t === viewTable }" @click="viewTable = t">{{ t }}</button>
      </div>
      <ResultTable :columns="tableData.columns" :rows="tableData.rows" />
    </section>

    <!-- ========== 5. ลองพิมพ์ SQL เอง ========== -->
    <details class="card">
      <summary><h2>⌨️ ลองพิมพ์ SQL เอง</h2></summary>
      <form class="raw-sql" @submit.prevent="runSql">
        <textarea v-model="rawSql" rows="5" spellcheck="false"></textarea>
        <button class="btn">▶ รัน SQL</button>
      </form>
      <p v-if="rawError" class="error">{{ rawError }}</p>
      <template v-else-if="rawResult">
        <p v-if="!rawResult.rows" class="muted">รันสำเร็จ เปลี่ยน {{ rawResult.changed }} แถว</p>
        <ResultTable v-else :columns="rawResult.columns" :rows="rawResult.rows" />
      </template>
    </details>

    <section class="card reset-card">
      <div>
        <h2>รีเซ็ตข้อมูล</h2>
        <p class="muted">ลบทุกอย่างที่ทดลองไว้ แล้วกลับไปใช้ข้อมูลตัวอย่างตอนเริ่มต้น</p>
      </div>
      <button class="btn danger" @click="reset">รีเซ็ตฐานข้อมูล</button>
    </section>
  </div>
</template>
