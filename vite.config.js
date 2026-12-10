import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

// vue()           = ให้ Vite อ่านไฟล์ .vue ได้
// viteSingleFile  = รวมหน้าเว็บทั้งหมด (HTML + JS + CSS + ฟอนต์) เป็นไฟล์เดียว → demo/index.html
//                   server.js เอาไฟล์นี้ไปส่งให้เบราว์เซอร์
export default defineConfig({
  plugins: [vue(), viteSingleFile()],
  build: {
    outDir: 'demo',
  },
})
