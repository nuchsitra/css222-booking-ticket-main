-- =========================================================
--  โครงสร้างฐานข้อมูล (Schema) ระบบจองบัตรคอนเสิร์ตออนไลน์ (MySQL)
--  ตาม Relation Schema ในสไลด์ มีทั้งหมด 7 ตาราง
-- =========================================================

-- ลบตารางเดิมก่อน (ใช้ตอนรีเซ็ต) ลบตารางลูกก่อนตารางแม่
DROP TABLE IF EXISTS Payment, Seat, Booking, Concert_Artists, Artists, Concert, Customer;

-- 1) Customer : ข้อมูลลูกค้า / สมาชิก (Username ห้ามซ้ำ)
CREATE TABLE Customer (
  Customer_ID INT PRIMARY KEY AUTO_INCREMENT,
  Name        VARCHAR(100) NOT NULL,
  Username    VARCHAR(50)  NOT NULL UNIQUE,
  Password    VARCHAR(100) NOT NULL,   -- งานจริงต้องเข้ารหัส (hash) ก่อนเก็บ อันนี้เก็บตรงๆ เพื่อให้ดูง่าย
  Phone       VARCHAR(20)  NOT NULL,
  Email       VARCHAR(100) NOT NULL,
  Address     VARCHAR(255)
);

-- 2) Concert : ข้อมูลคอนเสิร์ต
CREATE TABLE Concert (
  Concert_ID    INT PRIMARY KEY AUTO_INCREMENT,
  Concert_Name  VARCHAR(200) NOT NULL,
  Concert_Date  DATE         NOT NULL,   -- YYYY-MM-DD
  Concert_Time  VARCHAR(5)   NOT NULL,   -- HH:MM
  Venue_Name    VARCHAR(200) NOT NULL,
  Venue_Address VARCHAR(255) NOT NULL,
  Description   TEXT
);

-- 3) Artists : ข้อมูลศิลปิน
CREATE TABLE Artists (
  Artists_ID INT PRIMARY KEY AUTO_INCREMENT,
  Name       VARCHAR(100) NOT NULL
);

-- 4) Concert_Artists : ตารางเชื่อม Concert กับ Artists (ความสัมพันธ์ M:N)
--    คอนเสิร์ต 1 งานมีได้หลายศิลปิน / ศิลปิน 1 คนเล่นได้หลายคอนเสิร์ต
CREATE TABLE Concert_Artists (
  Concert_ID INT NOT NULL,
  Artists_ID INT NOT NULL,
  PRIMARY KEY (Concert_ID, Artists_ID),
  FOREIGN KEY (Concert_ID) REFERENCES Concert(Concert_ID),
  FOREIGN KEY (Artists_ID) REFERENCES Artists(Artists_ID)
);

-- 5) Booking : การจอง 1 ครั้ง (ลูกค้า 1 คนจองได้หลายครั้ง)
CREATE TABLE Booking (
  Booking_ID     INT PRIMARY KEY AUTO_INCREMENT,
  Customer_ID    INT      NOT NULL,
  Concert_ID     INT      NOT NULL,
  Booking_Date   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Total_Amount   INT      NOT NULL,
  Booking_Status VARCHAR(20) NOT NULL DEFAULT 'Pending'
                 CHECK (Booking_Status IN ('Pending', 'Paid', 'Cancelled')),
  FOREIGN KEY (Customer_ID) REFERENCES Customer(Customer_ID),
  FOREIGN KEY (Concert_ID)  REFERENCES Concert(Concert_ID)
);

-- 6) Seat : ที่นั่งของแต่ละคอนเสิร์ต
--    ★ เพิ่ม Concert_ID จากสไลด์ เพื่อให้แต่ละคอนเสิร์ตมีที่นั่งของตัวเอง
--      (ถ้าไม่มี ที่นั่ง VIP-1 จะมีแถวเดียวทั้งระบบ ขายได้แค่คอนเสิร์ตเดียว)
--    Booking_ID เป็น NULL = ที่นั่งยังว่าง
CREATE TABLE Seat (
  Concert_ID INT         NOT NULL,
  Zone       VARCHAR(10) NOT NULL,
  Seat_No    INT         NOT NULL,
  Booking_ID INT,
  Price      INT         NOT NULL,
  Status     VARCHAR(20) NOT NULL DEFAULT 'Available'
             CHECK (Status IN ('Available', 'Reserved', 'Sold')),
  PRIMARY KEY (Concert_ID, Zone, Seat_No),
  FOREIGN KEY (Concert_ID) REFERENCES Concert(Concert_ID),
  FOREIGN KEY (Booking_ID) REFERENCES Booking(Booking_ID)
);

-- 7) Payment : การชำระเงิน (ข้อมูลจำลอง ไม่ได้ตัดเงินจริง)
CREATE TABLE Payment (
  Payment_ID     INT PRIMARY KEY AUTO_INCREMENT,
  Booking_ID     INT      NOT NULL,
  Payment_Method VARCHAR(50) NOT NULL,
  Payment_Date   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Amount         INT      NOT NULL,
  Payment_Status VARCHAR(20) NOT NULL DEFAULT 'Success'
                 CHECK (Payment_Status IN ('Success', 'Failed')),
  FOREIGN KEY (Booking_ID) REFERENCES Booking(Booking_ID)
);
