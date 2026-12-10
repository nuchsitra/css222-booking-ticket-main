// จุดเริ่มต้นของเว็บ: แสดงหน้าเว็บ (App.vue)
import { createApp } from 'vue'
import App from './App.vue'

// ฟอนต์ (ฝังมาในไฟล์ ไม่ต้องต่อเน็ต)
import '@fontsource/itim/thai-400.css'
import '@fontsource/itim/latin-400.css'
import '@fontsource/gloock/latin-400.css'
import './style.css'

createApp(App).mount('#app')
