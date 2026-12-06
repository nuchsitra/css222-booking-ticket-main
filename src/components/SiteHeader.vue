<!-- แถบหัวเว็บ: โลโก้, เมนู, ปุ่มเข้าสู่ระบบ / ชื่อผู้ใช้ -->
<script setup>
import { currentUser, logout } from '../session.js'
import { go } from '../router.js'

function onLogout() {
  logout()
  go('')
}
</script>

<template>
  <header class="site-header">
    <a href="#/" class="logo">Concert<span>Ticket</span> <i>✦</i></a>

    <nav class="site-nav">
      <a href="#/">คอนเสิร์ตทั้งหมด</a>
      <a v-if="currentUser?.isAdmin" href="#/admin" class="admin-link">⚙️ จัดการระบบ</a>
      <a v-else href="#/my">บัตรของฉัน</a>
    </nav>

    <div class="user-box">
      <template v-if="currentUser">
        <span v-if="currentUser.isAdmin">👤 {{ currentUser.Name }}</span>
        <a v-else href="#/profile" class="profile-link">👤 {{ currentUser.Name }}</a>
        <button class="btn small ghost" @click="onLogout">ออกจากระบบ</button>
      </template>
      <template v-else>
        <a href="#/login" class="btn small ghost">เข้าสู่ระบบ</a>
        <a href="#/register" class="btn small">สมัครสมาชิก</a>
      </template>
    </div>
  </header>
</template>
