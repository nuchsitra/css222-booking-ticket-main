// =========================================================
//  สลับหน้าจาก URL (ส่วนหลัง #)
//    #/              หน้าแรก
//    #/concert/3     รายละเอียดคอนเสิร์ต id 3
//    #/pay/12        ชำระเงินการจอง id 12
//    #/my            บัตรของฉัน
//    #/login         เข้าสู่ระบบ
//    #/register      สมัครสมาชิก
//    #/admin         จัดการระบบ (เฉพาะ admin)
//    #/flow          เส้นทางข้อมูล (หน้าอธิบายฐานข้อมูล)
//    #/about         โครงสร้างโปรเจกต์
// =========================================================
import { ref } from 'vue'

// '#/concert/3' → { name: 'concert', id: 3 }
function readHash() {
  const [name, id] = location.hash.replace('#/', '').split('/')
  return { name: name || 'home', id: id ? Number(id) : null }
}

export const route = ref(readHash())

window.addEventListener('hashchange', () => {
  route.value = readHash()
  window.scrollTo(0, 0)
})

export function go(path) {
  location.hash = '#/' + path
}
