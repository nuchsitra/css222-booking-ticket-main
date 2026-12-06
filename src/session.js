// =========================================================
//  ผู้ใช้ที่ล็อกอินอยู่ (จำไว้ในเบราว์เซอร์ ปิดเปิดเว็บใหม่ยังล็อกอินอยู่)
// =========================================================
import { ref } from 'vue'

const KEY = 'concert-ticket-user'

// บัญชีผู้ดูแลระบบ: ในสไลด์ไม่มีตาราง Admin เลยกำหนดไว้ในโค้ดแทน (ไม่ได้อยู่ในฐานข้อมูล)
export const ADMIN_ACCOUNT = { username: 'admin', password: 'admin' }

// ลูกค้า: { Customer_ID, Name, Username }
// แอดมิน: { isAdmin: true, Name: 'ผู้ดูแลระบบ' }
// ยังไม่ล็อกอิน: null
export const currentUser = ref(JSON.parse(localStorage.getItem(KEY) || 'null'))

export function setUser(user) {
  currentUser.value = user
  localStorage.setItem(KEY, JSON.stringify(user))
}

export function logout() {
  currentUser.value = null
  localStorage.removeItem(KEY)
}
