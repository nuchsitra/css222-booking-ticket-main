<!-- โปสเตอร์คอนเสิร์ต (วาดด้วย CSS ไม่ใช้รูป) -->
<script setup>
import { computed } from 'vue'
import { posterOf } from '../utils.js'

const props = defineProps({ concertId: Number, name: String, big: Boolean })
const poster = computed(() => posterOf(props.concertId))
</script>

<template>
  <div class="poster" :class="{ big }" :style="{ background: `linear-gradient(150deg, ${poster.colors})` }">
    <span class="poster-spark s1">✦</span>
    <span class="poster-spark s2">✦</span>
    <div class="poster-icon">{{ poster.icon }}</div>
    <div class="poster-name">{{ name }}</div>
  </div>
</template>
