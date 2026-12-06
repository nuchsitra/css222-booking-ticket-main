// ฟังก์ชันช่วยเล็กๆ ที่ใช้หลายหน้า

// '2027-01-15' → 'ศ. 15 ม.ค. 2570'
export function formatDate(isoDate) {
  return new Date(isoDate + 'T00:00:00').toLocaleDateString('th-TH', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// 4500 → '4,500 บาท'
export function formatBaht(amount) {
  return Number(amount).toLocaleString('th-TH') + ' บาท'
}

// สี + ไอคอนโปสเตอร์ของแต่ละคอนเสิร์ต (แค่ตกแต่ง ไม่ได้อยู่ในฐานข้อมูล)
const POSTERS = [
  { icon: '🎤', colors: '#ff9ed2, #a78bfa' },
  { icon: '💿', colors: '#7dd3fc, #c084fc' },
  { icon: '🌙', colors: '#fbcfe8, #fde68a' },
  { icon: '🌿', colors: '#5eead4, #a5b4fc' },
]
export function posterOf(concertId) {
  return POSTERS[(concertId - 1) % POSTERS.length]
}

// สถานะการจอง → ข้อความภาษาไทย
export const STATUS_TEXT = {
  Pending: 'รอชำระเงิน',
  Paid: 'ชำระแล้ว',
  Cancelled: 'ยกเลิกแล้ว',
}
