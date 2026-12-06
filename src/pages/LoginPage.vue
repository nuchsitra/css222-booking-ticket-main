<!-- หน้าเข้าสู่ระบบ (ลูกค้า หรือ admin) -->
<script setup>
import { ref } from 'vue'
import { select, startAction } from '../db.js'
import { setUser, ADMIN_ACCOUNT } from '../session.js'
import { go } from '../router.js'

const username = ref('')
const password = ref('')
const error = ref('')

function login() {
  // แอดมิน: เช็กกับบัญชีในโค้ด
  if (username.value === ADMIN_ACCOUNT.username && password.value === ADMIN_ACCOUNT.password) {
    setUser({ isAdmin: true, Name: 'ผู้ดูแลระบบ' })
    return go('admin')
  }

  // ลูกค้า: หาในตาราง Customer
  startAction('login')
  const found = select('login', [username.value.trim(), password.value])
  if (found.length === 0) {
    error.value = 'Username หรือ Password ไม่ถูกต้อง'
    return
  }
  setUser(found[0])
  history.length > 1 ? history.back() : go('')
}
</script>

<template>
  <section class="auth card">
    <h1 class="display">เข้าสู่ระบบ</h1>
    <form @submit.prevent="login">
      <label>Username <input v-model="username" required autocomplete="username" /></label>
      <label>Password <input v-model="password" type="password" required autocomplete="current-password" /></label>
      <p v-if="error" class="error">{{ error }}</p>
      <button class="btn big full">เข้าสู่ระบบ</button>
    </form>
    <p>ยังไม่มีบัญชี? <a href="#/register">สมัครสมาชิก</a></p>
  </section>
</template>
