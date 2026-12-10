@echo off
chcp 65001 > nul
cd /d "%~dp0"

rem ครั้งแรก: ลงของที่ต้องใช้
if not exist node_modules (
  echo กำลังลงของครั้งแรก รอสักครู่...
  call npm install
)

rem สร้างหน้าเว็บ แล้วเปิดเซิร์ฟเวอร์ (เบราว์เซอร์จะเปิดเอง)
call npm start
pause
