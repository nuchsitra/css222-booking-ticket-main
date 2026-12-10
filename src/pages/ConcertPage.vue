<!-- หน้ารายละเอียดคอนเสิร์ต: ข้อมูล, ศิลปิน, ราคาแต่ละโซน, ผังที่นั่ง, ปุ่มจอง -->
<script setup>
import { ref, computed } from 'vue'
import { select, change, transaction, startAction } from '../db.js'
import { currentUser } from '../session.js'
import { go } from '../router.js'
import { formatDate, formatBaht, zoneColor } from '../utils.js'
import ConcertPoster from '../components/ConcertPoster.vue'
import SeatMap from '../components/SeatMap.vue'

const props = defineProps({ concertId: Number })

const concert = ref(null)
const artists = ref([])
const zones = ref([])
const seats = ref([])
const selected = ref([]) // ที่นั่งที่กำลังเลือก
const error = ref('')
const loading = ref(true)

const total = computed(() => selected.value.reduce((sum, s) => sum + s.Price, 0))

async function loadConcert() {
  startAction('concert')
  concert.value = (await select('getConcert', [props.concertId]))[0]
  artists.value = await select('concertArtists', [props.concertId])
  zones.value = await select('zoneSummary', [props.concertId])
  seats.value = await select('concertSeats', [props.concertId])
  loading.value = false
}

async function book() {
  // ยังไม่ล็อกอิน → ไปหน้าเข้าสู่ระบบก่อน
  if (!currentUser.value) return go('login')
  if (currentUser.value.isAdmin) return alert('บัญชี admin จองบัตรไม่ได้ กรุณาใช้บัญชีลูกค้า')

  startAction('book')
  try {
    const bookingId = await transaction(async () => {
      // 1) สร้างการจอง (Pending)
      const { newId } = await change('addBooking', [currentUser.value.Customer_ID, props.concertId, total.value])

      // 2) จองที่นั่งทีละที่ ถ้าที่ไหนแก้ไม่ได้ (changed = 0) แปลว่ามีคนจองตัดหน้า → โยน error → ROLLBACK
      for (const seat of selected.value) {
        const { changed } = await change('reserveSeat', [newId, props.concertId, seat.Zone, seat.Seat_No])
        if (changed === 0) throw new Error(`ที่นั่ง ${seat.Zone}-${seat.Seat_No} ถูกจองไปแล้ว`)
      }
      return newId
    })
    go('pay/' + bookingId) // จองสำเร็จ → ไปหน้าชำระเงิน
  } catch (e) {
    error.value = 'จองไม่สำเร็จ: ' + e.message
    selected.value = []
    loadConcert()
  }
}

loadConcert()
</script>

<template>
  <p v-if="loading" class="empty">กำลังโหลด...</p>
  <p v-else-if="!concert" class="empty">ไม่พบคอนเสิร์ตนี้</p>

  <template v-else>
    <a href="#/" class="back">← กลับหน้าแรก</a>

    <!-- ========== ข้อมูลคอนเสิร์ต ========== -->
    <section class="detail">
      <ConcertPoster :concert-id="concert.Concert_ID" :name="concert.Concert_Name" big />
      <div class="detail-info">
        <h1 class="display">{{ concert.Concert_Name }}</h1>
        <p>📅 {{ formatDate(concert.Concert_Date) }} · {{ concert.Concert_Time }} น.</p>
        <p>📍 {{ concert.Venue_Name }} — <span class="muted">{{ concert.Venue_Address }}</span></p>
        <p class="desc">{{ concert.Description }}</p>

        <h3>ศิลปิน</h3>
        <div class="chips">
          <span v-for="a in artists" :key="a.Artists_ID" class="chip">🎤 {{ a.Name }}</span>
        </div>

        <h3>ราคาบัตร</h3>
        <table class="price-table">
          <tr v-for="(z, i) in zones" :key="z.Zone">
            <td><i class="zone-swatch" :style="{ background: zoneColor(i) }"></i><b>โซน {{ z.Zone }}</b></td>
            <td>{{ formatBaht(z.Price) }}</td>
            <td :class="z.Available === 0 ? 'muted' : 'ok'">
              {{ z.Available === 0 ? 'เต็มแล้ว' : `ว่าง ${z.Available}/${z.Total}` }}
            </td>
          </tr>
        </table>
      </div>
    </section>

    <!-- ========== เลือกที่นั่ง ========== -->
    <h2 class="section-title">✦ เลือกที่นั่ง</h2>
    <p v-if="error" class="error">{{ error }}</p>

    <div class="booking-layout">
      <SeatMap v-model="selected" :seats="seats" />

      <aside class="summary card">
        <h3>สรุปการจอง</h3>
        <p v-if="selected.length === 0" class="muted">ยังไม่ได้เลือกที่นั่ง</p>
        <ul v-else class="summary-list">
          <li v-for="s in selected" :key="s.Zone + s.Seat_No">
            <span>{{ s.Zone }}-{{ s.Seat_No }}</span><span>{{ formatBaht(s.Price) }}</span>
          </li>
        </ul>
        <p class="summary-total"><span>รวม</span><b>{{ formatBaht(total) }}</b></p>

        <button class="btn big full" :disabled="selected.length === 0" @click="book">
          {{ currentUser ? 'จองที่นั่ง' : 'เข้าสู่ระบบเพื่อจอง' }}
        </button>
        <p class="muted small">จำกัดไม่เกิน 6 ที่นั่งต่อการซื้อ 1 ครั้ง</p>
      </aside>
    </div>
  </template>
</template>
