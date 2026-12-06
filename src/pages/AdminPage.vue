<!--
  หน้าจัดการระบบ (เฉพาะ admin)
  แท็บ: ภาพรวม · คอนเสิร์ต (เพิ่ม/แก้/ลบ) · ศิลปิน · การจองทั้งหมด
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
  artistIds: [], priceVip: 4500, priceA: 2800, priceB: 1500,
})
const form = ref(emptyForm())
const editingId = ref(null)
const showForm = ref(false)
const newArtist = ref('')
const message = ref('')

// ---------- โหลดข้อมูล ----------
function loadAll() {
  startAction('admin')
  stats.value = select('adminStats')[0]
  concerts.value = select('adminConcertSales')
  artists.value = select('listArtists')
}

function openBookings() {
  tab.value = 'bookings'
  startAction('admin-bookings')
  bookings.value = select('allBookings')
}

// ---------- คอนเสิร์ต ----------
function openAddForm() {
  form.value = emptyForm()
  editingId.value = null
  showForm.value = true
}

function openEditForm(c) {
  form.value = { ...emptyForm(), ...c }
  editingId.value = c.Concert_ID
  showForm.value = true
}

function saveConcert() {
  const f = form.value
  const info = [f.Concert_Name, f.Concert_Date, f.Concert_Time, f.Venue_Name, f.Venue_Address, f.Description]

  if (editingId.value) {
    // แก้ไข
    startAction('admin-edit')
    change('updateConcert', [...info, editingId.value])
    message.value = `แก้ไข "${f.Concert_Name}" แล้ว`
  } else {
    // เพิ่มใหม่: คอนเสิร์ต → ผูกศิลปิน → สร้างที่นั่ง (ทำเป็นชุดเดียวใน transaction)
    startAction('admin-add')
    transaction(() => {
      const { newId } = change('addConcert', info)
      for (const artistId of f.artistIds) change('addConcertArtist', [newId, artistId])
      change('createSeats', [newId, f.priceVip, f.priceA, f.priceB])
    })
    message.value = `เพิ่ม "${f.Concert_Name}" พร้อมที่นั่ง 92 ที่แล้ว`
  }
  showForm.value = false
  loadAll()
}

function deleteConcert(c) {
  if (!confirm(`ลบคอนเสิร์ต "${c.Concert_Name}"?`)) return
  startAction('admin-delete')
  try {
    transaction(() => {
      const { Bookings } = select('countConcertBookings', [c.Concert_ID])[0]
      if (Bookings > 0) throw new Error(`มีการจองแล้ว ${Bookings} รายการ ลบไม่ได้`)

      // ลบตารางลูกก่อน แล้วค่อยลบตารางแม่
      change('deleteConcertSeats', [c.Concert_ID])
      change('deleteConcertArtists', [c.Concert_ID])
      change('deleteConcert', [c.Concert_ID])
    })
    message.value = `ลบ "${c.Concert_Name}" แล้ว`
  } catch (e) {
    message.value = 'ลบไม่สำเร็จ: ' + e.message
  }
  loadAll()
}

// ---------- ศิลปิน ----------
function addArtist() {
  if (!newArtist.value.trim()) return
  startAction('admin-artist')
  change('addArtist', [newArtist.value.trim()])
  message.value = `เพิ่มศิลปิน "${newArtist.value.trim()}" แล้ว`
  newArtist.value = ''
  loadAll()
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

        <!-- ศิลปินและราคา ใช้ตอนเพิ่มใหม่เท่านั้น -->
        <template v-if="!editingId">
          <p><b>ศิลปิน</b> (เลือกได้หลายคน)</p>
          <div class="chips">
            <label v-for="a in artists" :key="a.Artists_ID" class="chip check" :class="{ on: form.artistIds.includes(a.Artists_ID) }">
              <input v-model="form.artistIds" type="checkbox" :value="a.Artists_ID" /> {{ a.Name }}
            </label>
          </div>
          <p><b>ราคาแต่ละโซน</b> (ระบบสร้างที่นั่งให้อัตโนมัติ)</p>
          <div class="form-grid three">
            <label>VIP (20 ที่) <input v-model.number="form.priceVip" type="number" min="0" required /></label>
            <label>A (36 ที่) <input v-model.number="form.priceA" type="number" min="0" required /></label>
            <label>B (36 ที่) <input v-model.number="form.priceB" type="number" min="0" required /></label>
          </div>
        </template>

        <div class="row-buttons">
          <button class="btn">บันทึก</button>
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
          <tr><th>#</th><th>ลูกค้า</th><th>คอนเสิร์ต</th><th>ที่นั่ง</th><th>ยอด</th><th>สถานะ</th><th>วันที่จอง</th></tr>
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
          </tr>
        </tbody>
      </table>
    </template>
  </template>
</template>
