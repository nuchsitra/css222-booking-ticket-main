<!-- หน้าแรก: แบนเนอร์คอนเสิร์ตเด่น + ช่องค้นหา + การ์ดคอนเสิร์ตทั้งหมด -->
<script setup>
import { ref, computed } from 'vue'
import { select, startAction } from '../db.js'
import { formatDate, formatBaht } from '../utils.js'
import ConcertPoster from '../components/ConcertPoster.vue'

const concerts = ref([]) // คอนเสิร์ตทั้งหมด
const keyword = ref('') // คำค้นหา
const matchedIds = ref(null) // id ที่ค้นเจอ (null = ไม่ได้ค้นหา)

const featured = computed(() => concerts.value[0])

// คอนเสิร์ตที่จะโชว์: ถ้ากำลังค้นหา โชว์เฉพาะที่ค้นเจอ
const shownConcerts = computed(() => {
  if (matchedIds.value === null) return concerts.value
  return concerts.value.filter((c) => matchedIds.value.includes(c.Concert_ID))
})

async function loadConcerts() {
  startAction('home')
  concerts.value = await select('listConcerts')
}

async function search() {
  const word = keyword.value.trim()
  if (word === '') return clearSearch()

  startAction('search')
  const found = await select('searchConcerts', [word, word])
  matchedIds.value = found.map((row) => row.Concert_ID)
}

function clearSearch() {
  keyword.value = ''
  matchedIds.value = null
}

loadConcerts()
</script>

<template>
  <!-- ========== แบนเนอร์ ========== -->
  <section v-if="featured" class="hero">
    <ConcertPoster :concert-id="featured.Concert_ID" :name="featured.Concert_Name" big />
    <div class="hero-info">
      <span class="tag">✦ คอนเสิร์ตแนะนำ</span>
      <h1 class="display">{{ featured.Concert_Name }}</h1>
      <p>📅 {{ formatDate(featured.Concert_Date) }} · {{ featured.Concert_Time }} น.</p>
      <p>📍 {{ featured.Venue_Name }}</p>
      <p>🎤 {{ featured.Artists }}</p>
      <a :href="`#/concert/${featured.Concert_ID}`" class="btn big">ซื้อบัตร เริ่มต้น {{ formatBaht(featured.Min_Price) }}</a>
    </div>
  </section>

  <!-- ========== ค้นหา ========== -->
  <form class="search-bar" @submit.prevent="search">
    <input v-model="keyword" placeholder="🔍 ค้นหาชื่อคอนเสิร์ต หรือ ชื่อศิลปิน เช่น Lunar Pop" />
    <button class="btn">ค้นหา</button>
    <button v-if="matchedIds !== null" type="button" class="btn ghost" @click="clearSearch">ล้าง</button>
  </form>

  <!-- ========== การ์ดคอนเสิร์ต ========== -->
  <h2 class="section-title">
    <template v-if="matchedIds === null">✦ คอนเสิร์ตทั้งหมด</template>
    <template v-else>ผลการค้นหา "{{ keyword }}" · เจอ {{ shownConcerts.length }} งาน</template>
  </h2>

  <p v-if="shownConcerts.length === 0" class="empty">ไม่พบคอนเสิร์ตที่ค้นหา 😢</p>

  <div class="concert-grid">
    <a v-for="c in shownConcerts" :key="c.Concert_ID" :href="`#/concert/${c.Concert_ID}`" class="concert-card">
      <ConcertPoster :concert-id="c.Concert_ID" :name="c.Concert_Name" />
      <div class="concert-card-body">
        <p class="date">{{ formatDate(c.Concert_Date) }}</p>
        <h3>{{ c.Concert_Name }}</h3>
        <p class="muted">📍 {{ c.Venue_Name }}</p>
        <p class="muted small">🎤 {{ c.Artists }}</p>
        <div class="card-foot">
          <span>เริ่มต้น <b>{{ formatBaht(c.Min_Price) }}</b></span>
          <span v-if="c.Seats_Left > 0" class="btn small">ซื้อบัตร</span>
          <span v-else class="badge gray">SOLD OUT</span>
        </div>
      </div>
    </a>
  </div>
</template>
