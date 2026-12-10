<!-- หน้าสมัครสมาชิก: เพิ่มแถวใหม่ในตาราง Customer -->
<script setup>
import { ref } from 'vue'
import { select, change, startAction } from '../db.js'
import { setUser } from '../session.js'
import { go } from '../router.js'

// ช่องในฟอร์ม = คอลัมน์ในตาราง Customer
const form = ref({ Name: '', Username: '', Password: '', Phone: '', Email: '', Address: '' })
const error = ref('')

async function register() {
  const f = form.value
  startAction('register')

  // 1) Username ซ้ำไหม
  const sameName = await select('checkUsername', [f.Username])
  if (sameName.length > 0) {
    error.value = 'Username นี้มีคนใช้แล้ว ลองชื่ออื่น'
    return
  }

  // 2) เพิ่มลูกค้าใหม่ แล้วล็อกอินให้เลย
  const { newId } = await change('addCustomer', [f.Name, f.Username, f.Password, f.Phone, f.Email, f.Address])
  setUser({ Customer_ID: newId, Name: f.Name, Username: f.Username })
  go('')
}
</script>

<template>
  <section class="auth card">
    <h1 class="display">สมัครสมาชิก</h1>
    <form @submit.prevent="register">
      <label>ชื่อ-นามสกุล <input v-model.trim="form.Name" required /></label>
      <label>Username <input v-model.trim="form.Username" required /></label>
      <label>Password <input v-model="form.Password" type="password" required minlength="4" /></label>
      <label>เบอร์โทร <input v-model.trim="form.Phone" required pattern="0[0-9]{9}" title="เบอร์ 10 หลัก ขึ้นต้นด้วย 0" /></label>
      <label>อีเมล <input v-model.trim="form.Email" type="email" required /></label>
      <label>ที่อยู่ <input v-model.trim="form.Address" /></label>
      <p v-if="error" class="error">{{ error }}</p>
      <button class="btn big full">สมัครสมาชิก</button>
    </form>
    <p>มีบัญชีแล้ว? <a href="#/login">เข้าสู่ระบบ</a></p>
  </section>
</template>
