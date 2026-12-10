// =========================================================
//  SQL ทุกคำสั่งที่เว็บใช้ อยู่ในไฟล์นี้ไฟล์เดียว ⭐
//
//  - หน้าเว็บ          → เรียก SQL จากไฟล์นี้ (ผ่าน db.js)
//  - หน้าเส้นทางข้อมูล  → อ่านคำอธิบายจากไฟล์นี้ไปแสดง
//  ดังนั้น SQL ที่โชว์ในหน้าเส้นทางข้อมูล = SQL ที่เว็บรันจริงเสมอ
//
//  ? คือช่องที่จะเติมค่าตอนรันจริง (parameter) ช่วยกัน SQL Injection
// =========================================================

export const queries = {
  // ---------- สมัครสมาชิก / เข้าสู่ระบบ ----------
  checkUsername: {
    type: 'SELECT',
    tables: ['Customer'],
    explain: 'เช็กว่า Username นี้มีคนใช้แล้วหรือยัง',
    sql: `SELECT Customer_ID
FROM Customer
WHERE Username = ?;`,
  },

  addCustomer: {
    type: 'INSERT',
    tables: ['Customer'],
    explain: 'เพิ่มลูกค้าใหม่ 1 แถว (Customer_ID สร้างให้อัตโนมัติ)',
    sql: `INSERT INTO Customer (Name, Username, Password, Phone, Email, Address)
VALUES (?, ?, ?, ?, ?, ?);`,
  },

  login: {
    type: 'SELECT',
    tables: ['Customer'],
    explain: 'หาลูกค้าที่ Username และ Password ตรงกัน ถ้าเจอ 1 แถว = เข้าสู่ระบบสำเร็จ',
    sql: `SELECT Customer_ID, Name, Username
FROM Customer
WHERE Username = ? AND Password = ?;`,
  },

  // ---------- ข้อมูลส่วนตัว ----------
  getCustomer: {
    type: 'SELECT',
    tables: ['Customer'],
    explain: 'ดึงข้อมูลส่วนตัวของลูกค้าที่ล็อกอินอยู่ (ไม่ดึง Password ออกมาแสดง)',
    sql: `SELECT Customer_ID, Name, Username, Phone, Email, Address
FROM Customer
WHERE Customer_ID = ?;`,
  },

  updateCustomer: {
    type: 'UPDATE',
    tables: ['Customer'],
    explain: 'แก้ข้อมูลส่วนตัว (Username แก้ไม่ได้ เพราะใช้ล็อกอินและต้องไม่ซ้ำ)',
    sql: `UPDATE Customer
SET Name = ?, Phone = ?, Email = ?, Address = ?
WHERE Customer_ID = ?;`,
  },

  changePassword: {
    type: 'UPDATE',
    tables: ['Customer'],
    explain: 'เปลี่ยนรหัสผ่าน: WHERE เช็กรหัสเดิมด้วย ถ้ารหัสเดิมผิดจะแก้ได้ 0 แถว = เปลี่ยนไม่สำเร็จ',
    sql: `UPDATE Customer
SET Password = ?
WHERE Customer_ID = ? AND Password = ?;`,
  },

  // ---------- หน้าแรก / ค้นหา ----------
  listConcerts: {
    type: 'SELECT',
    tables: ['Concert', 'Seat', 'Concert_Artists', 'Artists'],
    explain:
      'ดึงคอนเสิร์ตทั้งหมด + ราคาเริ่มต้น (MIN) + ที่นั่งว่าง (SUM) จากตาราง Seat ' +
      'และรวมชื่อศิลปินด้วย subquery ที่ JOIN Concert_Artists กับ Artists',
    sql: `SELECT c.Concert_ID, c.Concert_Name, c.Concert_Date, c.Concert_Time, c.Venue_Name,
       MIN(s.Price) AS Min_Price,
       SUM(s.Status = 'Available') AS Seats_Left,
       (SELECT GROUP_CONCAT(a.Name SEPARATOR ', ')
        FROM Concert_Artists ca
        JOIN Artists a ON a.Artists_ID = ca.Artists_ID
        WHERE ca.Concert_ID = c.Concert_ID) AS Artists
FROM Concert c
JOIN Seat s ON s.Concert_ID = c.Concert_ID
GROUP BY c.Concert_ID
ORDER BY c.Concert_Date;`,
  },

  searchConcerts: {
    type: 'SELECT',
    tables: ['Concert', 'Concert_Artists', 'Artists'],
    explain:
      'ค้นจากชื่อคอนเสิร์ต หรือชื่อศิลปิน ด้วย LIKE (% = ตัวอักษรอะไรก็ได้) ' +
      'ส่วนศิลปินใช้ EXISTS เช็กว่ามีศิลปินชื่อตรงในคอนเสิร์ตนั้นไหม',
    sql: `SELECT c.Concert_ID
FROM Concert c
WHERE c.Concert_Name LIKE CONCAT('%', ?, '%')
   OR EXISTS (SELECT 1
              FROM Concert_Artists ca
              JOIN Artists a ON a.Artists_ID = ca.Artists_ID
              WHERE ca.Concert_ID = c.Concert_ID
                AND a.Name LIKE CONCAT('%', ?, '%'));`,
  },

  // ---------- หน้ารายละเอียดคอนเสิร์ต ----------
  getConcert: {
    type: 'SELECT',
    tables: ['Concert'],
    explain: 'ดึงข้อมูลคอนเสิร์ตที่เลือก 1 แถว',
    sql: `SELECT *
FROM Concert
WHERE Concert_ID = ?;`,
  },

  concertArtists: {
    type: 'SELECT',
    tables: ['Concert_Artists', 'Artists'],
    explain: 'ดึงศิลปินของคอนเสิร์ตนี้ ต้องผ่านตารางเชื่อม Concert_Artists ก่อน แล้ว JOIN ไป Artists เอาชื่อ',
    sql: `SELECT a.Artists_ID, a.Name
FROM Concert_Artists ca
JOIN Artists a ON a.Artists_ID = ca.Artists_ID
WHERE ca.Concert_ID = ?;`,
  },

  zoneSummary: {
    type: 'SELECT',
    tables: ['Seat'],
    explain: 'สรุปแต่ละโซน: ราคา, ที่นั่งทั้งหมด (COUNT), ที่นั่งว่าง (SUM) ด้วย GROUP BY',
    sql: `SELECT Zone, Price,
       COUNT(*) AS Total,
       SUM(Status = 'Available') AS Available
FROM Seat
WHERE Concert_ID = ?
GROUP BY Zone, Price
ORDER BY Price DESC;`,
  },

  concertSeats: {
    type: 'SELECT',
    tables: ['Seat'],
    explain: 'ดึงที่นั่งทุกที่ของคอนเสิร์ตนี้ เพื่อวาดผังที่นั่ง (ที่ไม่ใช่ Available = กดไม่ได้)',
    sql: `SELECT Zone, Seat_No, Price, Status
FROM Seat
WHERE Concert_ID = ?
ORDER BY Zone, Seat_No;`,
  },

  // ---------- จองที่นั่ง ----------
  addBooking: {
    type: 'INSERT',
    tables: ['Booking'],
    explain: 'สร้างการจองใหม่ สถานะเริ่มต้นเป็น Pending (รอชำระเงิน) จากค่า DEFAULT',
    sql: `INSERT INTO Booking (Customer_ID, Concert_ID, Total_Amount)
VALUES (?, ?, ?);`,
  },

  reserveSeat: {
    type: 'UPDATE',
    tables: ['Seat'],
    explain:
      'ผูกที่นั่งกับการจอง (ใส่ Booking_ID) และเปลี่ยนเป็น Reserved ทีละที่ ' +
      'มีเงื่อนไข Status = Available กันจองซ้ำ ถ้าแก้ได้ 0 แถว = มีคนจองตัดหน้า → ROLLBACK',
    sql: `UPDATE Seat
SET Booking_ID = ?, Status = 'Reserved'
WHERE Concert_ID = ? AND Zone = ? AND Seat_No = ?
  AND Status = 'Available';`,
  },

  // ---------- ชำระเงิน ----------
  getBooking: {
    type: 'SELECT',
    tables: ['Booking', 'Concert', 'Seat'],
    explain: 'ดึงการจองพร้อมชื่อคอนเสิร์ต (JOIN Concert) และรวมเลขที่นั่ง (GROUP_CONCAT จาก Seat)',
    sql: `SELECT b.Booking_ID, b.Customer_ID, b.Total_Amount, b.Booking_Status,
       c.Concert_Name, c.Concert_Date, c.Concert_Time, c.Venue_Name,
       GROUP_CONCAT(CONCAT(s.Zone, '-', s.Seat_No) SEPARATOR ', ') AS Seats
FROM Booking b
JOIN Concert c ON c.Concert_ID = b.Concert_ID
LEFT JOIN Seat s ON s.Booking_ID = b.Booking_ID
WHERE b.Booking_ID = ?
GROUP BY b.Booking_ID;`,
  },

  addPayment: {
    type: 'INSERT',
    tables: ['Payment'],
    explain: 'บันทึกการชำระเงิน (ข้อมูลจำลอง ไม่ตัดเงินจริง)',
    sql: `INSERT INTO Payment (Booking_ID, Payment_Method, Amount)
VALUES (?, ?, ?);`,
  },

  markBookingPaid: {
    type: 'UPDATE',
    tables: ['Booking'],
    explain: 'เปลี่ยนสถานะการจองเป็น Paid',
    sql: `UPDATE Booking
SET Booking_Status = 'Paid'
WHERE Booking_ID = ?;`,
  },

  markSeatsSold: {
    type: 'UPDATE',
    tables: ['Seat'],
    explain: 'ที่นั่งของการจองนี้เปลี่ยนจาก Reserved เป็น Sold',
    sql: `UPDATE Seat
SET Status = 'Sold'
WHERE Booking_ID = ?;`,
  },

  // ---------- บัตรของฉัน / ยกเลิก ----------
  myBookings: {
    type: 'SELECT',
    tables: ['Booking', 'Concert', 'Seat', 'Payment'],
    explain:
      'ดึงการจองทั้งหมดของลูกค้าคนนี้ JOIN 4 ตาราง ' +
      '(LEFT JOIN เพราะบางการจองยังไม่มีที่นั่งหรือยังไม่จ่ายเงิน)',
    sql: `SELECT b.Booking_ID, b.Booking_Date, b.Total_Amount, b.Booking_Status,
       c.Concert_Name, c.Concert_Date, c.Concert_Time, c.Venue_Name,
       GROUP_CONCAT(CONCAT(s.Zone, '-', s.Seat_No) SEPARATOR ', ') AS Seats,
       MAX(p.Payment_Method) AS Payment_Method
FROM Booking b
JOIN Concert c       ON c.Concert_ID = b.Concert_ID
LEFT JOIN Seat s     ON s.Booking_ID = b.Booking_ID
LEFT JOIN Payment p  ON p.Booking_ID = b.Booking_ID
WHERE b.Customer_ID = ?
GROUP BY b.Booking_ID
ORDER BY b.Booking_ID DESC;`,
  },

  releaseSeats: {
    type: 'UPDATE',
    tables: ['Seat'],
    explain: 'คืนที่นั่ง: ล้าง Booking_ID เป็น NULL และกลับเป็น Available → คนอื่นจองต่อได้',
    sql: `UPDATE Seat
SET Booking_ID = NULL, Status = 'Available'
WHERE Booking_ID = ?;`,
  },

  cancelBooking: {
    type: 'UPDATE',
    tables: ['Booking'],
    explain: 'เปลี่ยนสถานะเป็น Cancelled (ไม่ลบทิ้ง เก็บไว้เป็นประวัติ)',
    sql: `UPDATE Booking
SET Booking_Status = 'Cancelled'
WHERE Booking_ID = ?;`,
  },

  // ---------- ผู้ดูแลระบบ (Admin) ----------
  adminStats: {
    type: 'SELECT',
    tables: ['Concert', 'Customer', 'Booking', 'Payment', 'Seat'],
    explain: 'ตัวเลขสรุปบนแดชบอร์ด: ใช้ subquery หลายตัว แต่ละตัวนับ (COUNT) หรือรวม (SUM) จากคนละตาราง',
    sql: `SELECT (SELECT COUNT(*) FROM Concert)  AS Concerts,
       (SELECT COUNT(*) FROM Customer) AS Customers,
       (SELECT COUNT(*) FROM Booking WHERE Booking_Status = 'Paid') AS Paid_Bookings,
       (SELECT COUNT(*) FROM Seat WHERE Status = 'Sold') AS Seats_Sold,
       (SELECT COALESCE(SUM(Amount), 0) FROM Payment
        WHERE Payment_Status = 'Success') AS Revenue;`,
  },

  adminConcertSales: {
    type: 'SELECT',
    tables: ['Concert', 'Seat'],
    explain: 'ยอดขายรายคอนเสิร์ต: นับที่นั่งที่ขายแล้ว/จองไว้ และรวมรายได้ (SUM + CASE WHEN)',
    sql: `SELECT c.Concert_ID, c.Concert_Name, c.Concert_Date, c.Concert_Time,
       c.Venue_Name, c.Venue_Address, c.Description,
       COUNT(s.Seat_No) AS Total_Seats,
       SUM(s.Status = 'Sold') AS Sold,
       SUM(s.Status = 'Reserved') AS Reserved,
       SUM(CASE WHEN s.Status = 'Sold' THEN s.Price ELSE 0 END) AS Revenue
FROM Concert c
LEFT JOIN Seat s ON s.Concert_ID = c.Concert_ID
GROUP BY c.Concert_ID
ORDER BY c.Concert_Date;`,
  },

  listArtists: {
    type: 'SELECT',
    tables: ['Artists', 'Concert_Artists'],
    explain: 'ดึงศิลปินทั้งหมด พร้อมนับว่าแต่ละคนเล่นกี่คอนเสิร์ต (LEFT JOIN ตารางเชื่อม + COUNT)',
    sql: `SELECT a.Artists_ID, a.Name, COUNT(ca.Concert_ID) AS Concerts
FROM Artists a
LEFT JOIN Concert_Artists ca ON ca.Artists_ID = a.Artists_ID
GROUP BY a.Artists_ID
ORDER BY a.Name;`,
  },

  addArtist: {
    type: 'INSERT',
    tables: ['Artists'],
    explain: 'เพิ่มศิลปินใหม่',
    sql: `INSERT INTO Artists (Name)
VALUES (?);`,
  },

  addConcert: {
    type: 'INSERT',
    tables: ['Concert'],
    explain: 'เพิ่มคอนเสิร์ตใหม่ 1 แถว',
    sql: `INSERT INTO Concert (Concert_Name, Concert_Date, Concert_Time,
                     Venue_Name, Venue_Address, Description)
VALUES (?, ?, ?, ?, ?, ?);`,
  },

  addConcertArtist: {
    type: 'INSERT',
    tables: ['Concert_Artists'],
    explain: 'ผูกศิลปินเข้ากับคอนเสิร์ต (เลือก 3 คน = รัน 3 ครั้ง) ลงตารางเชื่อม',
    sql: `INSERT INTO Concert_Artists (Concert_ID, Artists_ID)
VALUES (?, ?);`,
  },

  createSeats: {
    type: 'INSERT',
    tables: ['Seat'],
    explain:
      'สร้างที่นั่งของ 1 โซนในคำสั่งเดียว: WITH RECURSIVE สร้างเลข 1 ถึงจำนวนที่ต้องการ ' +
      'แล้วต่อเลขจากที่นั่งสุดท้ายของโซนนั้น (ถ้าเป็นโซนใหม่เริ่มที่ 1) ' +
      'ค่า ? เรียงเป็น Concert_ID, โซน, จำนวนที่นั่ง, ราคา',
    sql: `INSERT INTO Seat (Concert_ID, Zone, Seat_No, Price)
WITH RECURSIVE
  z(Concert_ID, Zone, Seats, Price) AS (SELECT ?, ?, ?, ?),
  numbers(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM numbers, z WHERE n < z.Seats)
SELECT z.Concert_ID, z.Zone,
       COALESCE((SELECT MAX(s.Seat_No) FROM Seat s
                 WHERE s.Concert_ID = z.Concert_ID AND s.Zone = z.Zone), 0) + n,
       z.Price
FROM z, numbers;`,
  },

  updateZonePrice: {
    type: 'UPDATE',
    tables: ['Seat'],
    explain: 'เปลี่ยนราคาทั้งโซน (ทำได้เฉพาะโซนที่ยังไม่มีคนจอง ราคาในการจองเดิมจะได้ไม่เพี้ยน)',
    sql: `UPDATE Seat SET Price = ?
WHERE Concert_ID = ? AND Zone = ?;`,
  },

  deleteZone: {
    type: 'DELETE',
    tables: ['Seat'],
    explain: 'ลบที่นั่งทั้งโซน (ทำได้เฉพาะโซนที่ยังไม่มีคนจอง)',
    sql: `DELETE FROM Seat
WHERE Concert_ID = ? AND Zone = ?;`,
  },

  updateConcert: {
    type: 'UPDATE',
    tables: ['Concert'],
    explain: 'แก้ไขข้อมูลคอนเสิร์ต',
    sql: `UPDATE Concert
SET Concert_Name = ?, Concert_Date = ?, Concert_Time = ?,
    Venue_Name = ?, Venue_Address = ?, Description = ?
WHERE Concert_ID = ?;`,
  },

  countConcertBookings: {
    type: 'SELECT',
    tables: ['Booking'],
    explain: 'เช็กก่อนลบ: ถ้าคอนเสิร์ตนี้มีคนจองแล้ว ห้ามลบ (ไม่งั้นการจองจะชี้ไปคอนเสิร์ตที่ไม่มีอยู่)',
    sql: `SELECT COUNT(*) AS Bookings
FROM Booking
WHERE Concert_ID = ?;`,
  },

  deleteConcertSeats: {
    type: 'DELETE',
    tables: ['Seat'],
    explain: 'ลบที่นั่งของคอนเสิร์ตก่อน (ตารางลูกที่มี FK ชี้มา ต้องลบก่อนตารางแม่)',
    sql: `DELETE FROM Seat
WHERE Concert_ID = ?;`,
  },

  deleteConcertArtists: {
    type: 'DELETE',
    tables: ['Concert_Artists'],
    explain: 'ลบการผูกศิลปินของคอนเสิร์ตนี้ (ตัวศิลปินยังอยู่ในตาราง Artists)',
    sql: `DELETE FROM Concert_Artists
WHERE Concert_ID = ?;`,
  },

  deleteConcert: {
    type: 'DELETE',
    tables: ['Concert'],
    explain: 'สุดท้ายลบตัวคอนเสิร์ต (ถ้าลบก่อนตารางลูก FOREIGN KEY จะไม่ยอม)',
    sql: `DELETE FROM Concert
WHERE Concert_ID = ?;`,
  },

  allBookings: {
    type: 'SELECT',
    tables: ['Booking', 'Customer', 'Concert', 'Seat', 'Payment'],
    explain: 'การจองทั้งหมดในระบบ JOIN 5 ตาราง เพื่อรู้ว่าใครจอง คอนเสิร์ตไหน ที่นั่งไหน จ่ายยัง',
    sql: `SELECT b.Booking_ID, cu.Name AS Customer_Name, cu.Username,
       c.Concert_Name, b.Booking_Date, b.Total_Amount, b.Booking_Status,
       GROUP_CONCAT(CONCAT(s.Zone, '-', s.Seat_No) SEPARATOR ', ') AS Seats,
       MAX(p.Payment_Method) AS Payment_Method
FROM Booking b
JOIN Customer cu    ON cu.Customer_ID = b.Customer_ID
JOIN Concert c      ON c.Concert_ID   = b.Concert_ID
LEFT JOIN Seat s    ON s.Booking_ID   = b.Booking_ID
LEFT JOIN Payment p ON p.Booking_ID   = b.Booking_ID
GROUP BY b.Booking_ID
ORDER BY b.Booking_ID DESC;`,
  },
}

// =========================================================
//  เส้นทางการใช้งาน: ผู้ใช้ทำอะไร → ใช้ SQL ข้อไหนบ้าง
//  (key ใช้ตอนเรียก startAction() ในหน้าเว็บ เพื่อจัดกลุ่ม SQL ที่รันจริง)
// =========================================================

export const journey = [
  { key: 'register', icon: '📝', title: 'สมัครสมาชิก', user: 'กรอกชื่อ, Username, Password, เบอร์, อีเมล, ที่อยู่', steps: ['checkUsername', 'addCustomer'] },
  { key: 'login', icon: '🔑', title: 'เข้าสู่ระบบ', user: 'กรอก Username และ Password', steps: ['login'] },
  { key: 'home', icon: '🏠', title: 'ดูคอนเสิร์ตทั้งหมด', user: 'เปิดหน้าแรก เห็นการ์ดคอนเสิร์ต ราคาเริ่มต้น และศิลปิน', steps: ['listConcerts'] },
  { key: 'search', icon: '🔍', title: 'ค้นหา', user: 'พิมพ์ชื่อคอนเสิร์ตหรือชื่อศิลปินในช่องค้นหา', steps: ['searchConcerts', 'listConcerts'] },
  { key: 'concert', icon: '🎤', title: 'ดูรายละเอียด', user: 'กดเข้าคอนเสิร์ต ดูข้อมูล ศิลปิน ราคาแต่ละโซน และผังที่นั่ง', steps: ['getConcert', 'concertArtists', 'zoneSummary', 'concertSeats'] },
  { key: 'book', icon: '💺', title: 'จองที่นั่ง', user: 'เลือกที่นั่งแล้วกด "จองที่นั่ง"', transaction: true, steps: ['addBooking', 'reserveSeat'] },
  { key: 'pay', icon: '💳', title: 'ชำระเงิน', user: 'เลือกวิธีจ่ายเงินแล้วกด "ชำระเงิน"', transaction: true, steps: ['getBooking', 'addPayment', 'markBookingPaid', 'markSeatsSold'] },
  { key: 'my', icon: '🎫', title: 'บัตรของฉัน', user: 'เปิดหน้า "บัตรของฉัน" ดูการจองทั้งหมด', steps: ['myBookings'] },
  { key: 'profile', icon: '👤', title: 'ข้อมูลส่วนตัว', user: 'กดชื่อตัวเองที่หัวเว็บ แก้เบอร์ อีเมล ที่อยู่ หรือเปลี่ยนรหัสผ่าน', steps: ['getCustomer', 'updateCustomer', 'changePassword'] },
  { key: 'cancel', icon: '❌', title: 'ยกเลิกการจอง', user: 'กด "ยกเลิก" ที่การจองที่ยังไม่จ่ายเงิน', transaction: true, steps: ['releaseSeats', 'cancelBooking'] },

  // ----- ฝั่งผู้ดูแลระบบ (admin) -----
  { key: 'admin', admin: true, icon: '📊', title: 'แดชบอร์ด', user: 'Admin เปิดหน้าจัดการระบบ ดูตัวเลขสรุปและยอดขาย', steps: ['adminStats', 'adminConcertSales', 'listArtists'] },
  { key: 'admin-add', admin: true, icon: '➕', title: 'เพิ่มคอนเสิร์ต', user: 'Admin กรอกข้อมูลคอนเสิร์ต เลือกศิลปิน ตั้งโซน จำนวนที่นั่ง และราคา แล้วกดบันทึก', transaction: true, steps: ['addConcert', 'addConcertArtist', 'createSeats'] },
  { key: 'admin-edit', admin: true, icon: '✏️', title: 'แก้ไขคอนเสิร์ต', user: 'Admin แก้ชื่อ วันเวลา สถานที่ หรือเปลี่ยนศิลปิน แล้วกดบันทึก', transaction: true, steps: ['concertArtists', 'updateConcert', 'deleteConcertArtists', 'addConcertArtist'] },
  { key: 'admin-zone', admin: true, icon: '💺', title: 'จัดการโซนและที่นั่ง', user: 'Admin เพิ่มโซน เพิ่มที่นั่ง เปลี่ยนราคา หรือลบโซนที่ยังไม่มีคนจอง', steps: ['zoneSummary', 'createSeats', 'updateZonePrice', 'deleteZone'] },
  { key: 'admin-delete', admin: true, icon: '🗑️', title: 'ลบคอนเสิร์ต', user: 'Admin กดลบคอนเสิร์ตที่ยังไม่มีคนจอง', transaction: true, steps: ['countConcertBookings', 'deleteConcertSeats', 'deleteConcertArtists', 'deleteConcert'] },
  { key: 'admin-artist', admin: true, icon: '🎙️', title: 'เพิ่มศิลปิน', user: 'Admin พิมพ์ชื่อศิลปินใหม่แล้วกดเพิ่ม', steps: ['addArtist'] },
  { key: 'admin-cancel', admin: true, icon: '🚫', title: 'ยกเลิกการจองที่ค้างจ่าย', user: 'Admin กดยกเลิกการจองที่ยังไม่จ่าย เพื่อคืนที่นั่งให้คนอื่น', transaction: true, steps: ['releaseSeats', 'cancelBooking'] },
  { key: 'admin-bookings', admin: true, icon: '📋', title: 'ดูการจองทั้งหมด', user: 'Admin เปิดแท็บการจองทั้งหมด', steps: ['allBookings'] },
]

// =========================================================
//  ข้อมูลตาราง (ใช้วาดแผนภาพในหน้าเส้นทางข้อมูล)
//  x, y = ตำแหน่งกล่องบนแผนภาพ (หน่วย px)
// =========================================================

export const tableInfo = {
  Artists: { x: 20, y: 20, about: 'ศิลปิน 1 แถว = 1 คน' },
  Concert_Artists: { x: 370, y: 20, about: 'ตารางเชื่อม: คอนเสิร์ตไหนมีศิลปินคนไหน' },
  Concert: { x: 720, y: 20, about: 'คอนเสิร์ต 1 แถว = 1 งาน' },
  Customer: { x: 20, y: 290, about: 'ลูกค้า / สมาชิก 1 แถว = 1 คน' },
  Booking: { x: 370, y: 290, about: 'การจอง 1 แถว = กดจอง 1 ครั้ง' },
  Seat: { x: 720, y: 290, about: 'ที่นั่ง 1 แถว = 1 ที่ ของคอนเสิร์ตหนึ่ง' },
  Payment: { x: 370, y: 540, about: 'การชำระเงิน 1 แถว = จ่าย 1 ครั้ง' },
}

// ความสัมพันธ์: one = ฝั่ง 1, many = ฝั่ง N, by = คอลัมน์ที่ใช้เชื่อม
export const relations = [
  { one: 'Artists', many: 'Concert_Artists', by: 'Artists_ID' },
  { one: 'Concert', many: 'Concert_Artists', by: 'Concert_ID' },
  { one: 'Customer', many: 'Booking', by: 'Customer_ID' },
  { one: 'Concert', many: 'Booking', by: 'Concert_ID' },
  { one: 'Booking', many: 'Seat', by: 'Booking_ID' },
  { one: 'Concert', many: 'Seat', by: 'Concert_ID' },
  { one: 'Booking', many: 'Payment', by: 'Booking_ID' },
]
