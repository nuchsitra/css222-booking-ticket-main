// จุดเริ่มต้นของเว็บ: เปิดฐานข้อมูลให้เสร็จก่อน แล้วค่อยแสดงหน้าเว็บ (App.vue)
import { createApp } from 'vue'
import App from './App.vue'
import { openDatabase } from './db.js'

// ฟอนต์ (ฝังมาในไฟล์ ไม่ต้องต่อเน็ต)
import '@fontsource/itim/thai-400.css'
import '@fontsource/itim/latin-400.css'
import '@fontsource/gloock/latin-400.css'
import './style.css'

await openDatabase()
createApp(App).mount('#app')
