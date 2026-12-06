-- =========================================================
--  ข้อมูลตัวอย่างเพิ่มเติม (ไว้ให้เว็บและหน้า admin ดูมีข้อมูล)
--
--  ★ ลบทิ้งได้: ลบไฟล์นี้ + ลบ 2 บรรทัดที่มีคำว่า sampleSql ใน src/db.js
--    แล้วรัน npm run build ใหม่
-- =========================================================

-- คอนเสิร์ตเพิ่ม 3 งาน (id 5–7)
INSERT INTO Concert (Concert_Name, Concert_Date, Concert_Time, Venue_Name, Venue_Address, Description) VALUES
  ('Bubblegum Pop Live', date('now', 'localtime', '+75 days'), '18:30',
   'Candy Dome', 'ถนนแจ้งวัฒนะ อำเภอปากเกร็ด นนทบุรี',
   'คอนเสิร์ตป๊อปหวานๆ สีชมพูทั้งฮอลล์ พร้อมโซนถ่ายรูป'),
  ('Rock the Cassette', date('now', 'localtime', '+90 days'), '20:00',
   'Cassette Hall', 'ถนนพระราม 9 แขวงห้วยขวาง กรุงเทพฯ',
   'คืนแห่งดนตรีร็อกยุค 2000 เสียงกีตาร์จัดเต็ม'),
  ('Starlight Acoustic', date('now', 'localtime', '+105 days'), '17:00',
   'Seaside Stage', 'หาดจอมเทียน อำเภอบางละมุง ชลบุรี',
   'ดนตรีอะคูสติกริมทะเลตอนพระอาทิตย์ตก');

INSERT INTO Artists (Name) VALUES
  ('Sugar Rush'),     -- 8
  ('The Rewinders'),  -- 9
  ('ดาวเหนือ');        -- 10

INSERT INTO Concert_Artists (Concert_ID, Artists_ID) VALUES
  (5, 8), (5, 4), (5, 2),
  (6, 9), (6, 5),
  (7, 10), (7, 6), (7, 7);

-- สร้างที่นั่งของคอนเสิร์ต 5–7 (แต่ละงานจัดโซนไม่เหมือนกัน)
WITH RECURSIVE
  numbers(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM numbers WHERE n < 60),
  zones(concert_id, zone, price, seats) AS (
    -- 5 Bubblegum Pop Live: ฮอลล์ 3 โซน
    SELECT 5, 'VIP', 3900, 16 UNION ALL
    SELECT 5, 'A',   2500, 30 UNION ALL
    SELECT 5, 'B',   1200, 30 UNION ALL
    -- 6 Rock the Cassette: คอนเสิร์ตร็อก หน้าเวที + โซนยืน
    SELECT 6, 'PIT', 3200, 24 UNION ALL
    SELECT 6, 'GA',  1800, 60 UNION ALL
    -- 7 Starlight Acoustic: ริมทะเล ระเบียงไม้ + ชายหาด
    SELECT 7, 'DECK',  2600, 16 UNION ALL
    SELECT 7, 'BEACH', 1500, 40
  )
INSERT INTO Seat (Concert_ID, Zone, Seat_No, Price)
SELECT z.concert_id, z.zone, numbers.n, z.price
FROM zones z
JOIN numbers ON numbers.n <= z.seats;

-- ลูกค้าเพิ่ม 5 คน (id 3–7) รหัสผ่าน 1234 ทุกคน
INSERT INTO Customer (Name, Username, Password, Phone, Email, Address) VALUES
  ('ปิ่นมุก แสงดาว',  'pinmuk', '1234', '0811112222', 'pinmuk@example.com', 'กรุงเทพฯ'),
  ('ภูมิ รักดนตรี',    'phum',   '1234', '0822223333', 'phum@example.com',   'ปทุมธานี'),
  ('ใบเตย หอมหวาน',   'baitoey','1234', '0833334444', 'baitoey@example.com','เชียงใหม่'),
  ('ก้อง กังวาน',      'kong',   '1234', '0844445555', 'kong@example.com',   'ขอนแก่น'),
  ('น้ำหวาน สดใส',    'namwan', '1234', '0855556666', 'namwan@example.com', 'ชลบุรี');

-- การจองตัวอย่าง (id 3–10)
INSERT INTO Booking (Customer_ID, Concert_ID, Total_Amount, Booking_Status) VALUES
  (3, 1,  9000, 'Paid'),       -- 3
  (4, 1,  8400, 'Paid'),       -- 4
  (5, 2,  3000, 'Paid'),       -- 5
  (6, 2,  4500, 'Paid'),       -- 6
  (7, 3,  5600, 'Paid'),       -- 7
  (3, 5,  1200, 'Pending'),    -- 8
  (4, 4, 18000, 'Paid'),       -- 9
  (5, 1,  1500, 'Cancelled');  -- 10 (ยกเลิกแล้ว ที่นั่งคืนไปแล้ว)

UPDATE Seat SET Booking_ID = 3, Status = 'Sold'     WHERE Concert_ID = 1 AND Zone = 'VIP' AND Seat_No IN (1, 2);
UPDATE Seat SET Booking_ID = 4, Status = 'Sold'     WHERE Concert_ID = 1 AND Zone = 'A'   AND Seat_No IN (1, 2, 3);
UPDATE Seat SET Booking_ID = 5, Status = 'Sold'     WHERE Concert_ID = 2 AND Zone = 'GA'  AND Seat_No IN (10, 11);
UPDATE Seat SET Booking_ID = 6, Status = 'Sold'     WHERE Concert_ID = 2 AND Zone = 'VIP' AND Seat_No = 7;
UPDATE Seat SET Booking_ID = 7, Status = 'Sold'     WHERE Concert_ID = 3 AND Zone = 'A'   AND Seat_No IN (15, 16);
UPDATE Seat SET Booking_ID = 8, Status = 'Reserved' WHERE Concert_ID = 5 AND Zone = 'B'   AND Seat_No = 1;
UPDATE Seat SET Booking_ID = 9, Status = 'Sold'     WHERE Concert_ID = 4 AND Zone = 'VIP' AND Seat_No IN (1, 2, 3, 4);

INSERT INTO Payment (Booking_ID, Payment_Method, Amount) VALUES
  (3, 'บัตรเครดิต',     9000),
  (4, 'พร้อมเพย์',      8400),
  (5, 'โอนผ่านธนาคาร',  3000),
  (6, 'พร้อมเพย์',      4500),
  (7, 'บัตรเครดิต',     5600),
  (9, 'บัตรเครดิต',    18000);
