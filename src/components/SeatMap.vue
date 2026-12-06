<!--
  ผังที่นั่ง: เวทีอยู่บน แล้วไล่โซนจากราคาแพงไปถูก (แต่ละคอนเสิร์ตมีโซนไม่เหมือนกัน)
  รับ     : seats = ที่นั่งทั้งหมดของคอนเสิร์ต [{ Zone, Seat_No, Price, Status }]
  v-model : selected = ที่นั่งที่ผู้ใช้กำลังเลือก (array ของ seat object)
-->
<script setup>
import { computed } from 'vue'
import { formatBaht, zoneColor } from '../utils.js'

const props = defineProps({ seats: Array })
const selected = defineModel({ type: Array, required: true })

const MAX_SEATS = 6 // จองได้ครั้งละไม่เกิน 6 ที่

// จัดกลุ่มที่นั่งตามโซน → [{ zone: 'VIP', price: 4500, seats: [...] }, ...]
const zones = computed(() => {
  const groups = []
  for (const seat of props.seats) {
    let group = groups.find((g) => g.zone === seat.Zone)
    if (!group) {
      group = { zone: seat.Zone, price: seat.Price, seats: [] }
      groups.push(group)
    }
    group.seats.push(seat)
  }
  return groups.sort((a, b) => b.price - a.price) // แพงสุดอยู่ใกล้เวที
})

function isSelected(seat) {
  return selected.value.some((s) => s.Zone === seat.Zone && s.Seat_No === seat.Seat_No)
}

function toggle(seat) {
  if (isSelected(seat)) {
    selected.value = selected.value.filter((s) => !(s.Zone === seat.Zone && s.Seat_No === seat.Seat_No))
  } else if (selected.value.length < MAX_SEATS) {
    selected.value = [...selected.value, seat]
  } else {
    alert(`จองได้ครั้งละไม่เกิน ${MAX_SEATS} ที่นั่ง`)
  }
}
</script>

<template>
  <div class="seat-map">
    <div class="stage">STAGE</div>

    <div v-for="(z, i) in zones" :key="z.zone" class="zone" :style="{ background: zoneColor(i) }">
      <div class="zone-label">โซน {{ z.zone }} · {{ formatBaht(z.price) }}</div>
      <div class="zone-seats">
        <button
          v-for="seat in z.seats"
          :key="seat.Seat_No"
          class="seat"
          :class="{ taken: seat.Status !== 'Available', selected: isSelected(seat) }"
          :disabled="seat.Status !== 'Available'"
          :title="`${seat.Zone}-${seat.Seat_No}`"
          @click="toggle(seat)"
        >
          {{ seat.Seat_No }}
        </button>
      </div>
    </div>

    <div class="legend">
      <span><i class="seat"></i> ว่าง</span>
      <span><i class="seat selected"></i> ที่เลือก</span>
      <span><i class="seat taken"></i> ไม่ว่าง</span>
    </div>
  </div>
</template>
