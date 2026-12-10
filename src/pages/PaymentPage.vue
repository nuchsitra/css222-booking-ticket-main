<!-- หน้าชำระเงิน → จ่ายเสร็จโชว์ E-Ticket
     (ตามขอบเขตระบบ: เป็นข้อมูลจำลอง ไม่ได้ตัดเงินจริง) -->
<script setup>
import { ref } from 'vue'
import { select, change, transaction, startAction } from '../db.js'
import { currentUser } from '../session.js'
import { formatDate, formatBaht } from '../utils.js'

const props = defineProps({ bookingId: Number })

const METHODS = [
  { name: 'บัตรเครดิต', icon: '💳' },
  { name: 'พร้อมเพย์', icon: '📱' },
  { name: 'โอนผ่านธนาคาร', icon: '🏦' },
]

const booking = ref(null)
const method = ref('พร้อมเพย์')
const loading = ref(true)

async function loadBooking() {
  startAction('pay')
  booking.value = (await select('getBooking', [props.bookingId]))[0]
  loading.value = false
}

async function pay() {
  startAction('pay')
  const b = booking.value
  await transaction(async () => {
    await change('addPayment', [b.Booking_ID, method.value, b.Total_Amount])
    await change('markBookingPaid', [b.Booking_ID])
    await change('markSeatsSold', [b.Booking_ID])
  })
  booking.value = (await select('getBooking', [props.bookingId]))[0]
}

loadBooking()
</script>

<template>
  <p v-if="loading" class="empty">กำลังโหลด...</p>
  <p v-else-if="!booking || booking.Customer_ID !== currentUser?.Customer_ID" class="empty">
    ไม่พบการจองนี้ (หรือยังไม่ได้เข้าสู่ระบบ)
  </p>

  <!-- ========== จ่ายแล้ว → E-Ticket ========== -->
  <section v-else-if="booking.Booking_Status === 'Paid'" class="center-box">
    <h1 class="display">ชำระเงินสำเร็จ ✦</h1>
    <div class="e-ticket">
      <div class="e-ticket-main">
        <span class="tag">E-TICKET</span>
        <h2>{{ booking.Concert_Name }}</h2>
        <p>📅 {{ formatDate(booking.Concert_Date) }} · {{ booking.Concert_Time }} น.</p>
        <p>📍 {{ booking.Venue_Name }}</p>
        <p>💺 ที่นั่ง <b>{{ booking.Seats }}</b></p>
      </div>
      <div class="e-ticket-stub">
        <small>BOOKING</small>
        <b>#{{ booking.Booking_ID }}</b>
        <small>{{ formatBaht(booking.Total_Amount) }}</small>
      </div>
    </div>
    <div class="row-buttons">
      <a href="#/my" class="btn ghost">ดูบัตรของฉัน</a>
      <a href="#/" class="btn">กลับหน้าแรก</a>
    </div>
  </section>

  <p v-else-if="booking.Booking_Status === 'Cancelled'" class="empty">การจองนี้ถูกยกเลิกแล้ว</p>

  <!-- ========== ยังไม่จ่าย → เลือกวิธีชำระ ========== -->
  <section v-else class="center-box">
    <h1 class="display">ชำระเงิน</h1>

    <div class="card">
      <h3>{{ booking.Concert_Name }}</h3>
      <p>📅 {{ formatDate(booking.Concert_Date) }} · {{ booking.Concert_Time }} น. · 📍 {{ booking.Venue_Name }}</p>
      <p>💺 ที่นั่ง <b>{{ booking.Seats }}</b></p>
      <p class="summary-total"><span>ยอดชำระ</span><b>{{ formatBaht(booking.Total_Amount) }}</b></p>
    </div>

    <h3>เลือกวิธีชำระเงิน</h3>
    <div class="methods">
      <label v-for="m in METHODS" :key="m.name" class="method" :class="{ active: method === m.name }">
        <input v-model="method" type="radio" :value="m.name" />
        <span class="method-icon">{{ m.icon }}</span>
        {{ m.name }}
      </label>
    </div>

    <button class="btn big full" @click="pay">ชำระเงิน {{ formatBaht(booking.Total_Amount) }}</button>
  </section>
</template>
