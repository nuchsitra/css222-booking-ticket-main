<!-- ตารางแสดงผลลัพธ์จากฐานข้อมูล (ใช้ทั้งส่วน "ข้อมูลในตาราง" และ "ลองพิมพ์ SQL เอง") -->
<script setup>
defineProps({ columns: Array, rows: Array })
</script>

<template>
  <p v-if="rows.length === 0" class="muted">(ไม่มีข้อมูล)</p>
  <div v-else class="table-scroll">
    <table>
      <thead>
        <tr><th v-for="col in columns" :key="col">{{ col }}</th></tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in rows" :key="i">
          <td v-for="(value, j) in row" :key="j">
            <i v-if="value === null" class="muted">NULL</i>
            <template v-else>{{ value }}</template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
