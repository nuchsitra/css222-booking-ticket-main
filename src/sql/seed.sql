-- =========================================================
--  ข้อมูลตัวอย่าง (Seed data)
--  ใส่ตอนเปิดเว็บครั้งแรก หรือตอนกดปุ่ม "รีเซ็ตฐานข้อมูล"
--  (ชื่อคอนเสิร์ตและศิลปินเป็นชื่อสมมติทั้งหมด)
-- =========================================================

-- date('now', '+20 days') = อีก 20 วันนับจากวันที่เปิดเว็บ → คอนเสิร์ตจะอยู่ในอนาคตเสมอ
INSERT INTO Concert (Concert_Name, Concert_Date, Concert_Time, Venue_Name, Venue_Address, Description) VALUES
  ('Neon Dream Fest 2027', date('now', 'localtime', '+20 days'), '18:00',
   'Pastel Arena', 'ถนนรัชดาภิเษก แขวงห้วยขวาง กรุงเทพฯ',
   'เทศกาลดนตรีป๊อปสีพาสเทลสุดสดใส รวมศิลปินดังเต็มคืน'),
  ('Y2K Party Night', date('now', 'localtime', '+34 days'), '19:30',
   'Cassette Hall', 'ถนนพระราม 9 แขวงห้วยขวาง กรุงเทพฯ',
   'ย้อนยุคปี 2000 กับเพลงฮิตและดีเจตลอดคืน แต่งตัวธีม Y2K มาเลย!'),
  ('สายลมแห่งรัก Live', date('now', 'localtime', '+48 days'), '19:00',
   'Moonlight Theatre', 'ถนนสุขุมวิท แขวงคลองเตย กรุงเทพฯ',
   'คอนเสิร์ตเพลงรักอบอุ่น ฟังสบายกับวงดนตรีสด'),
  ('Indie Garden 2027', date('now', 'localtime', '+62 days'), '16:00',
   'Green Park Stage', 'อำเภอเมือง จังหวัดเชียงใหม่',
   'ดนตรีอินดี้กลางสวน บรรยากาศชิลๆ ท่ามกลางธรรมชาติ');

INSERT INTO Artists (Name) VALUES
  ('Lunar Pop'),        -- 1
  ('The Pastel Kids'),  -- 2
  ('MILKY WAY'),        -- 3
  ('Glitter Girls'),    -- 4
  ('DJ Cassette'),      -- 5
  ('ฟ้าใส'),            -- 6
  ('วงหมอกจาง');        -- 7

-- ศิลปินบางคนเล่นหลายคอนเสิร์ต → เห็นความสัมพันธ์ M:N ชัดๆ
INSERT INTO Concert_Artists (Concert_ID, Artists_ID) VALUES
  (1, 1), (1, 2), (1, 3),
  (2, 4), (2, 5), (2, 1),
  (3, 6), (3, 7),
  (4, 7), (4, 2);

-- สร้างที่นั่งให้ทุกคอนเสิร์ตอัตโนมัติ (ไม่ต้องพิมพ์ทีละแถว)
--   numbers = ตัวเลข 1–80 (สร้างด้วย WITH RECURSIVE)
--   zones   = คอนเสิร์ตไหน มีโซนอะไร ราคาเท่าไร กี่ที่นั่ง (แต่ละงานจัดโซนไม่เหมือนกัน)
WITH RECURSIVE
  numbers(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM numbers WHERE n < 80),
  zones(concert_id, zone, price, seats) AS (
    -- 1 Neon Dream Fest: อารีน่าใหญ่ 4 โซน
    SELECT 1, 'VIP', 4500, 20 UNION ALL
    SELECT 1, 'A',   2800, 36 UNION ALL
    SELECT 1, 'B',   1500, 36 UNION ALL
    SELECT 1, 'C',    900, 40 UNION ALL
    -- 2 Y2K Party Night: ปาร์ตี้ ส่วนใหญ่เป็นโซนยืน
    SELECT 2, 'VIP', 4500, 12 UNION ALL
    SELECT 2, 'GA',  1500, 60 UNION ALL
    -- 3 สายลมแห่งรัก Live: โรงละคร มีชั้นบน
    SELECT 3, 'A',       2800, 30 UNION ALL
    SELECT 3, 'B',       2000, 30 UNION ALL
    SELECT 3, 'BALCONY', 1200, 24 UNION ALL
    -- 4 Indie Garden: กลางแจ้ง VIP ไม่กี่ที่ + โซนยืนในสวน
    SELECT 4, 'VIP',   4500, 10 UNION ALL
    SELECT 4, 'STAND',  990, 80
  )
INSERT INTO Seat (Concert_ID, Zone, Seat_No, Price)
SELECT z.concert_id, z.zone, numbers.n, z.price
FROM zones z
JOIN numbers ON numbers.n <= z.seats;

-- ลูกค้าตัวอย่าง (บัญชีสำหรับเดโม: demo / 1234)
INSERT INTO Customer (Name, Username, Password, Phone, Email, Address) VALUES
  ('สมใจ รักดนตรี', 'demo',  '1234', '0812345678', 'demo@example.com',  'กรุงเทพฯ'),
  ('มินนี่ ใจดี',   'minnie', '1234', '0898765432', 'minnie@example.com', 'นนทบุรี');

-- การจองตัวอย่าง: มินนี่ จ่ายเงินแล้ว 2 ที่ (VIP-5, VIP-6) / demo จองไว้ยังไม่จ่าย 1 ที่ (A-10)
INSERT INTO Booking (Customer_ID, Concert_ID, Total_Amount, Booking_Status) VALUES
  (2, 1, 9000, 'Paid'),
  (1, 1, 2800, 'Pending');

UPDATE Seat SET Booking_ID = 1, Status = 'Sold'
WHERE Concert_ID = 1 AND Zone = 'VIP' AND Seat_No IN (5, 6);

UPDATE Seat SET Booking_ID = 2, Status = 'Reserved'
WHERE Concert_ID = 1 AND Zone = 'A' AND Seat_No = 10;

INSERT INTO Payment (Booking_ID, Payment_Method, Amount) VALUES
  (1, 'พร้อมเพย์', 9000);
