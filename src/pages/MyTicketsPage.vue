<!-- หน้าบัตรของฉัน: การจองทั้งหมดของผู้ใช้ที่ล็อกอินอยู่ -->
<script setup>
import { ref } from 'vue'
import { select, change, transaction, startAction } from '../db.js'
import { currentUser } from '../session.js'
import { formatDate, formatBaht, STATUS_TEXT } from '../utils.js'

const bookings = ref([])

async function loadBookings() {
  if (!currentUser.value || currentUser.value.isAdmin) return
  startAction('my')
  bookings.value = await select('myBookings', [currentUser.value.Customer_ID])
}

async function cancel(bookingId) {
  if (!confirm('ยืนยันยกเลิกการจองนี้? ที่นั่งจะถูกคืนให้คนอื่นจองได้')) return
  startAction('cancel')
  await transaction(async () => {
    await change('releaseSeats', [bookingId])
    await change('cancelBooking', [bookingId])
  })
  loadBookings()
}

loadBookings()
</script>

<template>
  <h1 class="display">บัตรของฉัน</h1>

  <div v-if="!currentUser || currentUser.isAdmin" class="empty">
    <p>กรุณาเข้าสู่ระบบด้วยบัญชีลูกค้า</p>
    <a href="#/login" class="btn">เข้าสู่ระบบ</a>
  </div>

  <p v-else-if="bookings.length === 0" class="empty">ยังไม่มีการจอง <a href="#/">ไปเลือกคอนเสิร์ตเลย →</a></p>

  <div v-else class="ticket-list">
    <div v-for="b in bookings" :key="b.Booking_ID" class="ticket-item" :class="b.Booking_Status.toLowerCase()">
      <div class="ticket-item-main">
        <span class="badge" :class="b.Booking_Status.toLowerCase()">{{ STATUS_TEXT[b.Booking_Status] }}</span>
        <h3>#{{ b.Booking_ID }} · {{ b.Concert_Name }}</h3>
        <p class="muted">📅 {{ formatDate(b.Concert_Date) }} · {{ b.Concert_Time }} น. · 📍 {{ b.Venue_Name }}</p>
        <p>💺 {{ b.Seats || '(คืนที่นั่งแล้ว)' }} · <b>{{ formatBaht(b.Total_Amount) }}</b></p>
        <p v-if="b.Payment_Method" class="muted small">จ่ายด้วย {{ b.Payment_Method }}</p>
      </div>

      <div v-if="b.Booking_Status === 'Pending'" class="ticket-actions">
        <a :href="`#/pay/${b.Booking_ID}`" class="btn small">ชำระเงิน</a>
        <button class="btn small danger" @click="cancel(b.Booking_ID)">ยกเลิก</button>
      </div>
    </div>
  </div>
</template>
