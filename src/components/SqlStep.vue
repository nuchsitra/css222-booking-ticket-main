<!-- SQL 1 ขั้น: ชนิดคำสั่ง, ตารางที่ใช้, คำอธิบาย, โค้ด SQL (และค่าที่เติมจริง ถ้ามี) -->
<script setup>
defineProps({
  index: Number,
  type: String, // SELECT / INSERT / UPDATE / DELETE / BEGIN / COMMIT / ROLLBACK
  tables: Array,
  explain: String,
  sql: String,
  params: Array, // ค่าที่เติมแทน ? (มีเฉพาะ SQL ที่รันจริง)
  result: String, // ผลลัพธ์ เช่น "ได้ 3 แถว" (มีเฉพาะ SQL ที่รันจริง)
  showSql: Boolean,
})
</script>

<template>
  <div class="sql-step" :class="type.toLowerCase()">
    <span class="step-no">{{ index }}</span>
    <div class="sql-step-body">
      <div class="sql-step-head">
        <span class="type" :class="type.toLowerCase()">{{ type }}</span>
        <span v-for="t in tables" :key="t" class="table-chip">{{ t }}</span>
        <span v-if="result" class="muted small">→ {{ result }}</span>
      </div>
      <p v-if="explain">{{ explain }}</p>
      <pre v-if="showSql">{{ sql }}</pre>
      <p v-if="params && params.length" class="small">
        ค่าที่เติมแทน ? : <code>{{ JSON.stringify(params) }}</code>
      </p>
    </div>
  </div>
</template>
