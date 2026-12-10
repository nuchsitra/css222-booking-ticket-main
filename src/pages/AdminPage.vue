<!--
  หน้าจัดการระบบ (เฉพาะ admin)
  แท็บ: ภาพรวม · คอนเสิร์ต (เพิ่ม/แก้/ลบ + ศิลปิน + จัดการโซนและที่นั่ง) · ศิลปิน · การจองทั้งหมด (ยกเลิกที่ค้างจ่ายได้)
-->
<script setup>
import { ref } from 'vue'
import { select, change, transaction, startAction } from '../db.js'
import { currentUser } from '../session.js'
import { formatDate, formatBaht, STATUS_TEXT } from '../utils.js'

const tab = ref('overview') // 'overview' | 'concerts' | 'artists' | 'bookings'

const stats = ref({})
const concerts = ref([])
const artists = ref([])
const bookings = ref([])

// ฟอร์มคอนเสิร์ต: editingId = null → เพิ่มใหม่, มีค่า → แก้ไข
const emptyForm = () => ({
  Concert_Name: '', Concert_Date: '', Concert_Time: '19:00',
  Venue_Name: '', Venue_Address: '', Description: '',
  artistIds: [],
  zones: [
    { zone: 'VIP', seats: 20, price: 4500 },
    { zone: 'A', seats: 36, price: 2800 },
    { zone: 'B', seats: 36, price: 1500 },
  ],
})
const form = ref(emptyForm())
const editingId = ref(null)
const showForm = ref(false)
const newArtist = ref('')
const zones = ref([]) // โซนของคอนเสิร์ตที่กำลังแก้ไข (จาก zoneSummary)
const newZone = ref({ zone: '', seats: 20, price: 1000 })
const message = ref('')

// ---------- โหลดข้อมูล ----------
async function loadAll() {
  startAction('admin')
  stats.value = (await select('adminStats'))[0]
  concerts.value = await select('adminConcertSales')
  artists.value = await select('listArtists')
}

async function openBookings() {
  tab.value = 'bookings'
  startAction('admin-bookings')
  bookings.value = await select('allBookings')
}

// ---------- คอนเสิร์ต ----------
function openAddForm() {
  form.value = emptyForm()
  editingId.value = null
  showForm.value = true
}

async function openEditForm(c) {
  startAction('admin-edit')
  const artistIds = (await select('concertArtists', [c.Concert_ID])).map((a) => a.Artists_ID)
  form.value = { ...emptyForm(), ...c, artistIds }
  editingId.value = c.Concert_ID
  showForm.value = true
  await loadZones()
}

// ---------- โซนและที่นั่ง (ตอนแก้ไขคอนเสิร์ต) ----------
async function loadZones() {
  zones.value = (await select('zoneSummary', [editingId.value])).map((z) => ({ ...z, newPrice: z.Price, addSeats: 10 }))
}

// โซนที่มีคนจองแล้ว ห้ามเปลี่ยนราคา/ลบ (ไม่งั้นราคาในการจองเดิมจะไม่ตรง)
const isBooked = (z) => z.Available < z.Total

async function addZone() {
  const z = newZone.value
  const name = z.zone.trim()
  if (!name) return
  if (zones.value.some((x) => x.Zone === name)) {
    message.value = `มีโซน "${name}" อยู่แล้ว`
    return
  }
  startAction('admin-zone')
  await change('createSeats', [editingId.value, name, z.seats, z.price])
  message.value = `เพิ่มโซน ${name} (${z.seats} ที่) แล้ว`
  newZone.value = { zone: '', seats: 20, price: 1000 }
  await afterZoneChange()
}

async function addSeats(z) {
  startAction('admin-zone')
  await change('createSeats', [editingId.value, z.Zone, z.addSeats, z.Price])
  message.value = `เพิ่มที่นั่งโซน ${z.Zone} อีก ${z.addSeats} ที่แล้ว`
  await afterZoneChange()
}

async function updatePrice(z) {
  startAction('admin-zone')
  await change('updateZonePrice', [z.newPrice, editingId.value, z.Zone])
  message.value = `เปลี่ยนราคาโซน ${z.Zone} เป็น ${formatBaht(z.newPrice)} แล้ว`
  await afterZoneChange()
}

async function deleteZone(z) {
  if (!confirm(`ลบโซน ${z.Zone} (${z.Total} ที่)?`)) return
  startAction('admin-zone')
  await change('deleteZone', [editingId.value, z.Zone])
  message.value = `ลบโซน ${z.Zone} แล้ว`
  await afterZoneChange()
}

async function afterZoneChange() {
  startAction('admin-zone')
  await loadZones()
  concerts.value = await select('adminConcertSales')
}

// ฟอร์มเพิ่มคอนเสิร์ต: เพิ่ม/ลบแถวโซน
function addZoneRow() {
  form.value.zones.push({ zone: '', seats: 20, price: 1000 })
}

async function saveConcert() {
  const f = form.value
  if (!editingId.value) {
    const names = f.zones.map((z) => z.zone.trim())
    if (names.length === 0) return (message.value = 'ต้องมีอย่างน้อย 1 โซน')
    if (new Set(names).size !== names.length) return (message.value = 'ชื่อโซนซ้ำกัน')
  }
  const info = [f.Concert_Name, f.Concert_Date, f.Concert_Time, f.Venue_Name, f.Venue_Address, f.Description]

  if (editingId.value) {
    // แก้ไข: ข้อมูลคอนเสิร์ต + ศิลปิน (ลบการผูกเดิมทั้งหมด แล้วผูกใหม่ตามที่เลือก)
    const id = editingId.value
    startAction('admin-edit')
    await transaction(async () => {
      await change('updateConcert', [...info, id])
      await change('deleteConcertArtists', [id])
      for (const artistId of f.artistIds) await change('addConcertArtist', [id, artistId])
    })
    message.value = `แก้ไข "${f.Concert_Name}" แล้ว`
  } else {
    // เพิ่มใหม่: คอนเสิร์ต → ผูกศิลปิน → สร้างที่นั่ง (ทำเป็นชุดเดียวใน transaction)
    startAction('admin-add')
    await transaction(async () => {
      const { newId } = await change('addConcert', info)
      for (const artistId of f.artistIds) await change('addConcertArtist', [newId, artistId])
      for (const z of f.zones) await change('createSeats', [newId, z.zone.trim(), z.seats, z.price])
    })
    const total = f.zones.reduce((sum, z) => sum + z.seats, 0)
    message.value = `เพิ่ม "${f.Concert_Name}" พร้อมที่นั่ง ${total} ที่แล้ว`
  }
  showForm.value = false
  await loadAll()
}

async function deleteConcert(c) {
  if (!confirm(`ลบคอนเสิร์ต "${c.Concert_Name}"?`)) return
  startAction('admin-delete')
  try {
    await transaction(async () => {
      const { Bookings } = (await select('countConcertBookings', [c.Concert_ID]))[0]
      if (Bookings > 0) throw new Error(`มีการจองแล้ว ${Bookings} รายการ ลบไม่ได้`)

      // ลบตารางลูกก่อน แล้วค่อยลบตารางแม่
      await change('deleteConcertSeats', [c.Concert_ID])
      await change('deleteConcertArtists', [c.Concert_ID])
      await change('deleteConcert', [c.Concert_ID])
    })
    message.value = `ลบ "${c.Concert_Name}" แล้ว`
  } catch (e) {
    message.value = 'ลบไม่สำเร็จ: ' + e.message
  }
  await loadAll()
}

// ---------- ยกเลิกการจองที่ยังไม่จ่าย (คืนที่นั่ง) ----------
async function cancelBooking(b) {
  if (!confirm(`ยกเลิกการจอง #${b.Booking_ID} ของ ${b.Customer_Name}? ที่นั่งจะถูกคืน`)) return
  startAction('admin-cancel')
  await transaction(async () => {
    await change('releaseSeats', [b.Booking_ID])
    await change('cancelBooking', [b.Booking_ID])
  })
  message.value = `ยกเลิกการจอง #${b.Booking_ID} แล้ว`
  await loadAll()
  bookings.value = await select('allBookings')
}

// ---------- ศิลปิน ----------
async function addArtist() {
  if (!newArtist.value.trim()) return
  startAction('admin-artist')
  await change('addArtist', [newArtist.value.trim()])
  message.value = `เพิ่มศิลปิน "${newArtist.value.trim()}" แล้ว`
  newArtist.value = ''
  await loadAll()
}

if (currentUser.value?.isAdmin) loadAll()
</script>

<template>
  <div v-if="!currentUser?.isAdmin" class="empty">
    <p>หน้านี้สำหรับผู้ดูแลระบบเท่านั้น</p>
    <a href="#/login" class="btn">เข้าสู่ระบบ admin</a>
  </div>

  <template v-else>
    <h1 class="display">จัดการระบบ ⚙️</h1>

    <div class="tabs">
      <button class="tab" :class="{ active: tab === 'overview' }" @click="tab = 'overview'">📊 ภาพรวม</button>
      <button class="tab" :class="{ active: tab === 'concerts' }" @click="tab = 'concerts'">🎤 คอนเสิร์ต</button>
      <button class="tab" :class="{ active: tab === 'artists' }" @click="tab = 'artists'">🎙️ ศิลปิน</button>
      <button class="tab" :class="{ active: tab === 'bookings' }" @click="openBookings">📋 การจองทั้งหมด</button>
    </div>

    <p v-if="message" class="notice" @click="message = ''">{{ message }} ✕</p>

    <!-- ========== ภาพรวม ========== -->
    <template v-if="tab === 'overview'">
      <div class="stat-grid">
        <div class="stat"><small>รายได้ทั้งหมด</small><b>{{ formatBaht(stats.Revenue) }}</b></div>
        <div class="stat"><small>ที่นั่งขายแล้ว</small><b>{{ stats.Seats_Sold }}</b></div>
        <div class="stat"><small>การจองที่จ่ายแล้ว</small><b>{{ stats.Paid_Bookings }}</b></div>
        <div class="stat"><small>ลูกค้า</small><b>{{ stats.Customers }}</b></div>
        <div class="stat"><small>คอนเสิร์ต</small><b>{{ stats.Concerts }}</b></div>
      </div>

      <h2 class="section-title">ยอดขายรายคอนเสิร์ต</h2>
      <div class="card">
        <div v-for="c in concerts" :key="c.Concert_ID" class="sales-row">
          <div class="sales-name">
            <b>{{ c.Concert_Name }}</b>
            <small class="muted">{{ formatDate(c.Concert_Date) }}</small>
          </div>
          <div class="bar">
            <div class="bar-sold" :style="{ width: (c.Sold / c.Total_Seats) * 100 + '%' }"></div>
            <div class="bar-reserved" :style="{ width: (c.Reserved / c.Total_Seats) * 100 + '%' }"></div>
          </div>
          <small>{{ c.Sold }}/{{ c.Total_Seats }} ที่ · {{ formatBaht(c.Revenue) }}</small>
        </div>
        <p class="legend small">
          <span><i class="dot sold"></i> ขายแล้ว</span>
          <span><i class="dot reserved"></i> จองไว้ ยังไม่จ่าย</span>
        </p>
      </div>
    </template>

    <!-- ========== คอนเสิร์ต ========== -->
    <template v-if="tab === 'concerts'">
      <button v-if="!showForm" class="btn" @click="openAddForm">➕ เพิ่มคอนเสิร์ต</button>

      <form v-if="showForm" class="card admin-form" @submit.prevent="saveConcert">
        <h3>{{ editingId ? 'แก้ไขคอนเสิร์ต #' + editingId : 'เพิ่มคอนเสิร์ตใหม่' }}</h3>
        <div class="form-grid">
          <label class="wide">ชื่อคอนเสิร์ต <input v-model.trim="form.Concert_Name" required /></label>
          <label>วันที่ <input v-model="form.Concert_Date" type="date" required /></label>
          <label>เวลา <input v-model="form.Concert_Time" type="time" required /></label>
          <label>สถานที่ <input v-model.trim="form.Venue_Name" required /></label>
          <label>ที่อยู่สถานที่ <input v-model.trim="form.Venue_Address" required /></label>
          <label class="wide">รายละเอียด <textarea v-model.trim="form.Description" rows="2"></textarea></label>
        </div>

        <p><b>ศิลปิน</b> (เลือกได้หลายคน)</p>
        <div class="chips">
          <label v-for="a in artists" :key="a.Artists_ID" class="chip check" :class="{ on: form.artistIds.includes(a.Artists_ID) }">
            <input v-model="form.artistIds" type="checkbox" :value="a.Artists_ID" /> {{ a.Name }}
          </label>
        </div>

        <!-- ตอนเพิ่มใหม่: กำหนดโซนทั้งหมด แล้วสร้างพร้อมคอนเสิร์ต -->
        <template v-if="!editingId">
          <p><b>โซนและที่นั่ง</b></p>
          <div v-for="(z, i) in form.zones" :key="i" class="zone-row">
            <label>โซน <input v-model="z.zone" required maxlength="10" /></label>
            <label>จำนวนที่นั่ง <input v-model.number="z.seats" type="number" min="1" max="200" required /></label>
            <label>ราคา (บาท) <input v-model.number="z.price" type="number" min="0" required /></label>
            <button type="button" class="btn small danger" :disabled="form.zones.length === 1" @click="form.zones.splice(i, 1)">ลบ</button>
          </div>
          <button type="button" class="btn small ghost" @click="addZoneRow">➕ เพิ่มโซน</button>
        </template>

        <!-- ตอนแก้ไข: จัดการโซนของคอนเสิร์ตนี้ (กดแล้วบันทึกทันที) -->
        <template v-else>
          <p><b>โซนและที่นั่ง</b> <small class="muted">โซนที่มีคนจองแล้ว เพิ่มที่นั่งได้อย่างเดียว</small></p>
          <table class="data-table zone-table">
            <thead><tr><th>โซน</th><th>ที่นั่ง</th><th>ราคา (บาท)</th><th>เพิ่มที่นั่ง</th><th></th></tr></thead>
            <tbody>
              <tr v-for="z in zones" :key="z.Zone">
                <td><b>{{ z.Zone }}</b></td>
                <td>{{ z.Total }} <small class="muted">(ว่าง {{ z.Available }})</small></td>
                <td class="nowrap">
                  <input v-model.number="z.newPrice" type="number" min="0" :disabled="isBooked(z)" />
                  <button type="button" class="btn small ghost" :disabled="isBooked(z) || z.newPrice === z.Price" @click="updatePrice(z)">เปลี่ยนราคา</button>
                </td>
                <td class="nowrap">
                  <input v-model.number="z.addSeats" type="number" min="1" max="200" />
                  <button type="button" class="btn small ghost" @click="addSeats(z)">เพิ่ม</button>
                </td>
                <td><button type="button" class="btn small danger" :disabled="isBooked(z)" @click="deleteZone(z)">ลบโซน</button></td>
              </tr>
            </tbody>
          </table>
          <div class="zone-row">
            <label>โซนใหม่ <input v-model="newZone.zone" maxlength="10" placeholder="เช่น C" /></label>
            <label>จำนวนที่นั่ง <input v-model.number="newZone.seats" type="number" min="1" max="200" /></label>
            <label>ราคา (บาท) <input v-model.number="newZone.price" type="number" min="0" /></label>
            <button type="button" class="btn small" @click="addZone">➕ เพิ่มโซน</button>
          </div>
        </template>

        <div class="row-buttons">
          <button class="btn">บันทึกข้อมูลคอนเสิร์ต</button>
          <button type="button" class="btn ghost" @click="showForm = false">ยกเลิก</button>
        </div>
      </form>

      <table class="data-table">
        <thead>
          <tr><th>#</th><th>คอนเสิร์ต</th><th>วันที่</th><th>สถานที่</th><th>ขายแล้ว</th><th></th></tr>
        </thead>
        <tbody>
          <tr v-for="c in concerts" :key="c.Concert_ID">
            <td>{{ c.Concert_ID }}</td>
            <td><b>{{ c.Concert_Name }}</b></td>
            <td>{{ formatDate(c.Concert_Date) }} {{ c.Concert_Time }}</td>
            <td>{{ c.Venue_Name }}</td>
            <td>{{ c.Sold }}/{{ c.Total_Seats }}</td>
            <td class="nowrap">
              <button class="btn small ghost" @click="openEditForm(c)">แก้ไข</button>
              <button class="btn small danger" @click="deleteConcert(c)">ลบ</button>
            </td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- ========== ศิลปิน ========== -->
    <template v-if="tab === 'artists'">
      <form class="search-bar" @submit.prevent="addArtist">
        <input v-model="newArtist" placeholder="ชื่อศิลปินใหม่" />
        <button class="btn">➕ เพิ่มศิลปิน</button>
      </form>
      <table class="data-table">
        <thead><tr><th>#</th><th>ชื่อศิลปิน</th><th>เล่นกี่คอนเสิร์ต</th></tr></thead>
        <tbody>
          <tr v-for="a in artists" :key="a.Artists_ID">
            <td>{{ a.Artists_ID }}</td>
            <td>🎤 {{ a.Name }}</td>
            <td>{{ a.Concerts }}</td>
          </tr>
        </tbody>
      </table>
    </template>

    <!-- ========== การจองทั้งหมด ========== -->
    <template v-if="tab === 'bookings'">
      <table class="data-table">
        <thead>
          <tr><th>#</th><th>ลูกค้า</th><th>คอนเสิร์ต</th><th>ที่นั่ง</th><th>ยอด</th><th>สถานะ</th><th>วันที่จอง</th><th></th></tr>
        </thead>
        <tbody>
          <tr v-for="b in bookings" :key="b.Booking_ID">
            <td>{{ b.Booking_ID }}</td>
            <td>{{ b.Customer_Name }} <small class="muted">@{{ b.Username }}</small></td>
            <td>{{ b.Concert_Name }}</td>
            <td>{{ b.Seats || '-' }}</td>
            <td>{{ formatBaht(b.Total_Amount) }}</td>
            <td><span class="badge" :class="b.Booking_Status.toLowerCase()">{{ STATUS_TEXT[b.Booking_Status] }}</span></td>
            <td class="small">{{ b.Booking_Date }}</td>
            <td>
              <button v-if="b.Booking_Status === 'Pending'" class="btn small danger" @click="cancelBooking(b)">ยกเลิก</button>
            </td>
          </tr>
        </tbody>
      </table>
    </template>
  </template>
</template>
