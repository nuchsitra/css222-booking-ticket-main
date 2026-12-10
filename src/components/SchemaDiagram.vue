<!--
  แผนภาพตาราง + เส้นเชื่อมความสัมพันธ์ (ใช้ในหน้าเส้นทางข้อมูล)

  รับ   : highlight = { Booking: 'write', Seat: 'read', ... } ตารางที่จะไฮไลต์
          selected  = ชื่อตารางที่กำลังเปิดดูข้อมูล
  ส่งออก: pick(ชื่อตาราง) เมื่อกดที่กล่องตาราง

  วิธีวาด: กล่องตาราง = HTML วางตามตำแหน่ง x, y ใน queries.js
           เส้นเชื่อม = SVG วาดทับด้านหลัง
-->
<script setup>
import { ref, computed, watch } from 'vue'
import { tableInfo, relations } from '../queries.js'
import { getColumns, countRows, dbVersion } from '../db.js'

const props = defineProps({ highlight: Object, selected: String })
const emit = defineEmits(['pick'])

const BOX_WIDTH = 250
const HEADER = 40 // ความสูงหัวกล่อง
const ROW = 24 // ความสูงต่อ 1 คอลัมน์

// ข้อมูลกล่องตาราง: ตำแหน่ง ขนาด คอลัมน์ จำนวนแถว
// โหลดจาก MySQL ใหม่ทุกครั้งที่ข้อมูลเปลี่ยน (จำนวนแถวอัปเดต)
const boxes = ref(null)
watch(
  dbVersion,
  async () => {
    const result = {}
    for (const [name, info] of Object.entries(tableInfo)) {
      const columns = await getColumns(name)
      result[name] = {
        name,
        x: info.x,
        y: info.y,
        w: BOX_WIDTH,
        h: HEADER + columns.length * ROW + 8,
        columns,
        count: await countRows(name),
      }
    }
    boxes.value = result
  },
  { immediate: true },
)

const canvasHeight = computed(() => Math.max(...Object.values(boxes.value).map((b) => b.y + b.h)) + 20)

// เส้นเชื่อม 1 เส้น = จุดหลายจุดต่อกัน (เส้นหักมุม)
const lines = computed(() =>
  relations.map((rel) => {
    const one = boxes.value[rel.one]
    const many = boxes.value[rel.many]
    const points = connect(one, many)
    const active = props.highlight[rel.one] && props.highlight[rel.many]
    return {
      ...rel,
      active,
      path: 'M ' + points.map((p) => `${p.x} ${p.y}`).join(' L '),
      oneLabel: labelNear(points[0], points[1]),
      manyLabel: labelNear(points[points.length - 1], points[points.length - 2]),
      middle: middleOf(points),
    }
  }),
)

// หาจุดเชื่อมระหว่าง 2 กล่อง
function connect(a, b) {
  const [left, right] = a.x <= b.x ? [a, b] : [b, a]
  let points

  if (a.y === b.y) {
    // อยู่แถวเดียวกัน → เส้นแนวนอน
    const y = a.y + 56
    points = [{ x: left.x + left.w, y }, { x: right.x, y }]
  } else if (a.x === b.x) {
    // อยู่คอลัมน์เดียวกัน → เส้นแนวตั้ง
    const [top, bottom] = a.y < b.y ? [a, b] : [b, a]
    const x = a.x + a.w / 2
    points = [{ x, y: top.y + top.h }, { x, y: bottom.y }]
  } else {
    // อยู่เฉียงกัน → ขึ้นจากกล่องล่าง แล้วเลี้ยวเข้าข้างกล่องบน
    const [top, bottom] = a.y < b.y ? [a, b] : [b, a]
    const y = top.y + top.h - 30
    const x = bottom.x + bottom.w / 2
    const edgeX = top.x > bottom.x ? top.x : top.x + top.w
    points = [{ x, y: bottom.y }, { x, y }, { x: edgeX, y }]
  }

  // ให้จุดแรกอยู่ฝั่ง "1" เสมอ
  const p = points[0]
  const startsAtA = p.x >= a.x && p.x <= a.x + a.w && p.y >= a.y && p.y <= a.y + a.h
  return startsAtA ? points : points.reverse()
}

// ตำแหน่งป้าย 1 / N ใกล้ปลายเส้น
function labelNear(end, next) {
  const dx = Math.sign(next.x - end.x)
  const dy = Math.sign(next.y - end.y)
  return { x: end.x + dx * 16 + (dy !== 0 ? 10 : 0), y: end.y + dy * 18 + (dx !== 0 ? -8 : 0) }
}

// ตำแหน่งชื่อคอลัมน์ที่ใช้เชื่อม (วางข้างเส้น ไม่ให้ทับป้าย 1 / N)
function middleOf(points) {
  const a = points[points.length - 2]
  const b = points[points.length - 1]
  const vertical = a.x === b.x
  return {
    x: vertical ? a.x - 8 : (a.x + b.x) / 2,
    y: vertical ? (a.y + b.y) / 2 + 4 : a.y + 18,
    anchor: vertical ? 'end' : 'middle',
  }
}
</script>

<template>
  <p v-if="!boxes" class="muted center">กำลังโหลด...</p>
  <div v-else class="diagram-scroll">
    <div class="diagram" :style="{ height: canvasHeight + 'px' }">
      <!-- เส้นเชื่อม -->
      <svg class="diagram-lines" :height="canvasHeight">
        <g v-for="line in lines" :key="line.one + line.many" :class="{ active: line.active }">
          <path :d="line.path" />
          <text :x="line.oneLabel.x" :y="line.oneLabel.y" class="card-label">1</text>
          <text :x="line.manyLabel.x" :y="line.manyLabel.y" class="card-label">N</text>
          <text v-if="line.active" :x="line.middle.x" :y="line.middle.y" :text-anchor="line.middle.anchor" class="by-label">{{ line.by }}</text>
        </g>
      </svg>

      <!-- กล่องตาราง -->
      <button
        v-for="box in boxes"
        :key="box.name"
        class="table-box"
        :class="[highlight[box.name], { selected: selected === box.name }]"
        :style="{ left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' }"
        @click="emit('pick', box.name)"
      >
        <div class="table-head">
          <b>{{ box.name }}</b>
          <span class="count">{{ box.count }} แถว</span>
        </div>
        <div v-for="col in box.columns" :key="col.name" class="table-col">
          <span v-if="col.isPrimaryKey" class="key pk" title="Primary Key">PK</span>
          <span v-if="col.isForeignKey" class="key fk" title="Foreign Key">FK</span>
          {{ col.name }}
        </div>
      </button>
    </div>
  </div>
</template>
