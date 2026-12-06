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
// เลือกตาม Concert_ID: งาน 1 ได้แบบแรก งาน 2 ได้แบบที่สอง ... ครบ 8 แบบแล้ววนใหม่
const POSTERS = [
  { icon: '🎤', colors: '#ff9ed2, #a78bfa' },
  { icon: '💿', colors: '#7dd3fc, #c084fc' },
  { icon: '🌙', colors: '#fbcfe8, #fde68a' },
  { icon: '🌿', colors: '#5eead4, #a5b4fc' },
  { icon: '🍬', colors: '#f9a8d4, #fcd34d' },
  { icon: '🎸', colors: '#a78bfa, #f472b6' },
  { icon: '🌅', colors: '#fdba74, #c4b5fd' },
  { icon: '🎹', colors: '#93c5fd, #f9a8d4' },
]
export function posterOf(concertId) {
  return POSTERS[(concertId - 1) % POSTERS.length]
}

// สีพื้นของโซน: ให้ตามลำดับราคา ไม่ผูกกับชื่อโซน
//   โซนแพงสุดได้สีชมพูเสมอ (สีนี้ใช้กับโซนแพงสุดเท่านั้น)
//   โซนที่เหลือวนใน 5 สีถัดไป → ไม่มีโซนไหนสีซ้ำกับโซนแพงสุด
const TOP_ZONE_COLOR = '#ffd6ea'
const OTHER_ZONE_COLORS = ['#e6dcff', '#d3f5ef', '#fff1c2', '#dbeafe', '#ffe4d1']
export function zoneColor(index) {
  if (index === 0) return TOP_ZONE_COLOR
  return OTHER_ZONE_COLORS[(index - 1) % OTHER_ZONE_COLORS.length]
}

// สถานะการจอง → ข้อความภาษาไทย
export const STATUS_TEXT = {
  Pending: 'รอชำระเงิน',
  Paid: 'ชำระแล้ว',
  Cancelled: 'ยกเลิกแล้ว',
}
