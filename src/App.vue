<!--
  โครงหลักของเว็บ: เลือกว่าจะแสดงหน้าไหน ตาม URL (ดู router.js)
  หน้าเส้นทางข้อมูล (#/flow) และโครงสร้างโปรเจกต์ (#/about) เข้าได้จากลิงก์ท้ายเว็บ
-->
<script setup>
import { route } from './router.js'
import SiteHeader from './components/SiteHeader.vue'
import HomePage from './pages/HomePage.vue'
import ConcertPage from './pages/ConcertPage.vue'
import PaymentPage from './pages/PaymentPage.vue'
import MyTicketsPage from './pages/MyTicketsPage.vue'
import LoginPage from './pages/LoginPage.vue'
import RegisterPage from './pages/RegisterPage.vue'
import FlowPage from './pages/FlowPage.vue'
import AdminPage from './pages/AdminPage.vue'
import AboutPage from './pages/AboutPage.vue'
import ProfilePage from './pages/ProfilePage.vue'
</script>

<template>
  <FlowPage v-if="route.name === 'flow'" />
  <AboutPage v-else-if="route.name === 'about'" />

  <template v-else>
    <SiteHeader />
    <main class="page">
      <!-- :key ทำให้เปลี่ยนคอนเสิร์ตแล้วหน้าโหลดใหม่ -->
      <ConcertPage v-if="route.name === 'concert'" :key="route.id" :concert-id="route.id" />
      <PaymentPage v-else-if="route.name === 'pay'" :key="route.id" :booking-id="route.id" />
      <MyTicketsPage v-else-if="route.name === 'my'" />
      <LoginPage v-else-if="route.name === 'login'" />
      <RegisterPage v-else-if="route.name === 'register'" />
      <ProfilePage v-else-if="route.name === 'profile'" />
      <AdminPage v-else-if="route.name === 'admin'" />
      <HomePage v-else />
    </main>
    <footer class="site-footer">
      <span>© 2026 ConcertTicket ✦ จองบัตรคอนเสิร์ตออนไลน์</span>
      <a href="#/flow" class="footer-link">เส้นทางข้อมูล</a>
      <a href="#/about" class="footer-link">โครงสร้างโปรเจกต์</a>
    </footer>
  </template>
</template>
