import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

// vue()           = ให้ Vite อ่านไฟล์ .vue ได้
// viteSingleFile  = รวมทุกอย่าง (HTML + JS + CSS + ฐานข้อมูล SQLite) เป็นไฟล์เดียว
//                   ผลลัพธ์อยู่ที่ demo/index.html → ดับเบิลคลิกเปิดได้เลย
export default defineConfig({
  plugins: [vue(), viteSingleFile()],
  build: {
    outDir: 'demo',
  },
})
