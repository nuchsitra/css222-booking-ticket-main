<!-- หน้าข้อมูลส่วนตัว: แก้ข้อมูลในตาราง Customer และเปลี่ยนรหัสผ่าน -->
<script setup>
import { ref } from 'vue'
import { select, change, startAction } from '../db.js'
import { currentUser, setUser } from '../session.js'

const form = ref(null)
const message = ref('')
const pw = ref({ old: '', new: '' })
const pwMessage = ref('')

async function load() {
  if (!currentUser.value || currentUser.value.isAdmin) return
  startAction('profile')
  form.value = (await select('getCustomer', [currentUser.value.Customer_ID]))[0]
}

async function save() {
  const f = form.value
  startAction('profile')
  await change('updateCustomer', [f.Name, f.Phone, f.Email, f.Address, f.Customer_ID])
  setUser({ ...currentUser.value, Name: f.Name }) // ชื่อบนหัวเว็บเปลี่ยนตาม
  message.value = 'บันทึกแล้ว'
}

async function changePassword() {
  startAction('profile')
  const { changed } = await change('changePassword', [pw.value.new, form.value.Customer_ID, pw.value.old])
  pwMessage.value = changed === 1 ? 'เปลี่ยนรหัสผ่านแล้ว' : 'รหัสผ่านเดิมไม่ถูกต้อง'
  pw.value = { old: '', new: '' }
}

load()
</script>

<template>
  <div v-if="!form" class="empty">
    <p>กรุณาเข้าสู่ระบบด้วยบัญชีลูกค้า</p>
    <a href="#/login" class="btn">เข้าสู่ระบบ</a>
  </div>

  <section v-else class="auth card">
    <h1 class="display">ข้อมูลส่วนตัว</h1>
    <form @submit.prevent="save">
      <label>Username <input :value="form.Username" disabled /></label>
      <label>ชื่อ-นามสกุล <input v-model.trim="form.Name" required @input="message = ''" /></label>
      <label>เบอร์โทร <input v-model.trim="form.Phone" required pattern="0[0-9]{9}" title="เบอร์ 10 หลัก ขึ้นต้นด้วย 0" @input="message = ''" /></label>
      <label>อีเมล <input v-model.trim="form.Email" type="email" required @input="message = ''" /></label>
      <label>ที่อยู่ <input v-model.trim="form.Address" @input="message = ''" /></label>
      <p v-if="message" class="success">{{ message }}</p>
      <button class="btn big full">บันทึก</button>
    </form>

    <h3>เปลี่ยนรหัสผ่าน</h3>
    <form @submit.prevent="changePassword">
      <label>รหัสผ่านเดิม <input v-model="pw.old" type="password" required /></label>
      <label>รหัสผ่านใหม่ <input v-model="pw.new" type="password" required minlength="4" /></label>
      <p v-if="pwMessage" :class="pwMessage === 'เปลี่ยนรหัสผ่านแล้ว' ? 'success' : 'error'">{{ pwMessage }}</p>
      <button class="btn ghost full">เปลี่ยนรหัสผ่าน</button>
    </form>
  </section>
</template>
