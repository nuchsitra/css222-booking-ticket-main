-- =========================================================
--  โครงสร้างฐานข้อมูล (Schema) ระบบจองบัตรคอนเสิร์ตออนไลน์
--  ตาม Relation Schema ในสไลด์ มีทั้งหมด 7 ตาราง
-- =========================================================

-- 1) Customer : ข้อมูลลูกค้า / สมาชิก (Username ห้ามซ้ำ)
CREATE TABLE Customer (
  Customer_ID INTEGER PRIMARY KEY AUTOINCREMENT,
  Name        TEXT NOT NULL,
  Username    TEXT NOT NULL UNIQUE,
  Password    TEXT NOT NULL,   -- งานจริงต้องเข้ารหัส (hash) ก่อนเก็บ อันนี้เก็บตรงๆ เพื่อให้ดูง่าย
  Phone       TEXT NOT NULL,
  Email       TEXT NOT NULL,
  Address     TEXT
);

-- 2) Concert : ข้อมูลคอนเสิร์ต
CREATE TABLE Concert (
  Concert_ID    INTEGER PRIMARY KEY AUTOINCREMENT,
  Concert_Name  TEXT NOT NULL,
  Concert_Date  TEXT NOT NULL,   -- YYYY-MM-DD
  Concert_Time  TEXT NOT NULL,   -- HH:MM
  Venue_Name    TEXT NOT NULL,
  Venue_Address TEXT NOT NULL,
  Description   TEXT
);

-- 3) Artists : ข้อมูลศิลปิน
CREATE TABLE Artists (
  Artists_ID INTEGER PRIMARY KEY AUTOINCREMENT,
  Name       TEXT NOT NULL
);

-- 4) Concert_Artists : ตารางเชื่อม Concert กับ Artists (ความสัมพันธ์ M:N)
--    คอนเสิร์ต 1 งานมีได้หลายศิลปิน / ศิลปิน 1 คนเล่นได้หลายคอนเสิร์ต
CREATE TABLE Concert_Artists (
  Concert_ID INTEGER NOT NULL REFERENCES Concert(Concert_ID),
  Artists_ID INTEGER NOT NULL REFERENCES Artists(Artists_ID),
  PRIMARY KEY (Concert_ID, Artists_ID)
);

-- 5) Booking : การจอง 1 ครั้ง (ลูกค้า 1 คนจองได้หลายครั้ง)
CREATE TABLE Booking (
  Booking_ID     INTEGER PRIMARY KEY AUTOINCREMENT,
  Customer_ID    INTEGER NOT NULL REFERENCES Customer(Customer_ID),
  Concert_ID     INTEGER NOT NULL REFERENCES Concert(Concert_ID),
  Booking_Date   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
  Total_Amount   INTEGER NOT NULL,
  Booking_Status TEXT    NOT NULL DEFAULT 'Pending'
                 CHECK (Booking_Status IN ('Pending', 'Paid', 'Cancelled'))
);

-- 6) Seat : ที่นั่งของแต่ละคอนเสิร์ต
--    ★ เพิ่ม Concert_ID จากสไลด์ เพื่อให้แต่ละคอนเสิร์ตมีที่นั่งของตัวเอง
--      (ถ้าไม่มี ที่นั่ง VIP-1 จะมีแถวเดียวทั้งระบบ ขายได้แค่คอนเสิร์ตเดียว)
--    Booking_ID เป็น NULL = ที่นั่งยังว่าง
CREATE TABLE Seat (
  Concert_ID INTEGER NOT NULL REFERENCES Concert(Concert_ID),
  Zone       TEXT    NOT NULL,
  Seat_No    INTEGER NOT NULL,
  Booking_ID INTEGER REFERENCES Booking(Booking_ID),
  Price      INTEGER NOT NULL,
  Status     TEXT    NOT NULL DEFAULT 'Available'
             CHECK (Status IN ('Available', 'Reserved', 'Sold')),
  PRIMARY KEY (Concert_ID, Zone, Seat_No)
);

-- 7) Payment : การชำระเงิน (ข้อมูลจำลอง ไม่ได้ตัดเงินจริง)
CREATE TABLE Payment (
  Payment_ID     INTEGER PRIMARY KEY AUTOINCREMENT,
  Booking_ID     INTEGER NOT NULL REFERENCES Booking(Booking_ID),
  Payment_Method TEXT    NOT NULL,
  Payment_Date   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
  Amount         INTEGER NOT NULL,
  Payment_Status TEXT    NOT NULL DEFAULT 'Success'
                 CHECK (Payment_Status IN ('Success', 'Failed'))
);
