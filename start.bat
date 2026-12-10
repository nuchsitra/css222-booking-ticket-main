@echo off
chcp 65001 > nul
cd /d "%~dp0"

rem ครั้งแรก: ลงของที่ต้องใช้
if not exist node_modules (
  echo กำลังลงของครั้งแรก รอสักครู่...
  call npm install
)

rem สร้างหน้าเว็บใหม่ แล้วเปิดเว็บ
rem (ถ้าเว็บเปิดอยู่แล้วเบื้องหลัง → แค่เปิดเบราว์เซอร์ แล้วหน้าต่างนี้ปิดเอง)
call npm start
if errorlevel 1 pause
