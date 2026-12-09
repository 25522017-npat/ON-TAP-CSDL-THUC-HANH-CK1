-- Lược đồ "QUẢN LÝ BÁN CĂN HỘ TRẢ GÓP" (đề LT 2022-2023) + dữ liệu mẫu có ca biên.
-- Dữ liệu thỏa cả 2 RBTV câu 1.1 (diện tích > 50 → kỳ hạn ≥ 24; số phòng ≤ 3 → kỳ hạn ≤ 36).
-- Dữ liệu mẫu để tự chạy lời giải SQL trên web (lời giải tham khảo, tự soạn, đã chạy thử trên SQL Server 2025).
-- Cách dùng: mở file trong SSMS, bấm Execute (F5). File tự tạo CSDL LT_CANHO.
-- Nếu máy đã có CSDL LT_CANHO thì xóa trước: USE master; DROP DATABASE LT_CANHO;
CREATE DATABASE LT_CANHO;
GO
USE LT_CANHO;
GO
SET NOCOUNT ON;
CREATE TABLE KHACHHANG (MAKH CHAR(4) PRIMARY KEY, TENKH NVARCHAR(40), NGAYSINH DATE, DIACHI NVARCHAR(60), CMND VARCHAR(12));
CREATE TABLE LOAICH (MALCH CHAR(3) PRIMARY KEY, TENLCH NVARCHAR(20), NHOMCC NVARCHAR(20));
CREATE TABLE CANHO (MACH VARCHAR(5) PRIMARY KEY, TENCH NVARCHAR(30), MALCH CHAR(3) REFERENCES LOAICH(MALCH), DIENTICH DECIMAL(6,1),
  VITRI NVARCHAR(30), SOPHONG INT, GIA BIGINT);
CREATE TABLE HINHTHUCTG (MAHT CHAR(4) PRIMARY KEY, TENHT NVARCHAR(30), PHANTRAMTT DECIMAL(5,2), LAISUAT DECIMAL(5,2), KYHAN INT);
CREATE TABLE TRAGOP (MATG CHAR(4) PRIMARY KEY, MACH VARCHAR(5) REFERENCES CANHO(MACH), MAKH CHAR(4) REFERENCES KHACHHANG(MAKH),
  MAHT CHAR(4) REFERENCES HINHTHUCTG(MAHT), NGAYMUA DATE, SOTIENTT BIGINT);

INSERT INTO KHACHHANG VALUES
 ('KH01', N'Nguyễn Văn An',  '1980-03-15', N'Quận 1, TP.HCM',      '079080000001'),
 ('KH02', N'Trần Thị Bình',  '1985-12-31', N'Quận 3, TP.HCM',      '079185000002'),  -- biên năm 1985
 ('KH03', N'Lê Văn Cường',   '1979-12-31', N'Thủ Đức, TP.HCM',     '079079000003'),  -- ngoài 1980-1985
 ('KH04', N'Phạm Thị Dung',  '1986-01-01', N'Biên Hòa, Đồng Nai',  '075186000004'),
 ('KH05', N'Hoàng Văn Em',   '1982-06-06', N'Quận 7, TP.HCM',      '079082000005'),
 ('KH06', N'Võ Thị Giang',   '1990-09-09', N'Quận 2, TP.HCM',      '079190000006'),
 ('KH07', N'Đỗ Minh Hải',    '1975-07-07', N'Dĩ An, Bình Dương',   '074075000007'),
 ('KH08', N'Bùi Quốc Khánh', '1988-08-08', N'Quận 9, TP.HCM',      '079088000008');

INSERT INTO LOAICH VALUES
 ('L01', N'penthouse',    N'cao cấp'),   ('L02', N'duplex',       N'cao cấp'),
 ('L03', N'studio',       N'cao cấp'),   ('L04', N'shophouse',    N'cao cấp'),
 ('L05', N'thông thường', N'trung cấp'), ('L06', N'penthouse',    N'trung cấp'),
 ('L07', N'thông thường', N'bình dân'),  ('L08', N'shophouse',    N'trung cấp'),
 ('L09', N'duplex',       N'trung cấp');

INSERT INTO HINHTHUCTG VALUES
 ('HT01', N'Ngắn hạn 12 tháng',  50, 0.5, 12),
 ('HT02', N'Trung hạn 36 tháng', 30, 0.7, 36),
 ('HT03', N'Dài hạn 180 tháng',  20, 0.8, 180),
 ('HT04', N'Dài hạn 240 tháng',  15, 0.9, 240),
 ('HT05', N'Trung hạn 24 tháng', 40, 0.6, 24);

INSERT INTO CANHO VALUES
 ('CH01', N'Penthouse A1', 'L01', 150, N'Tầng 30',   5, 25000000000),
 ('CH02', N'Penthouse A2', 'L01', 160, N'Tầng 31',   5, 27000000000),
 ('CH03', N'Duplex B1',    'L02', 120, N'Tầng 20',   4, 12000000000),
 ('CH04', N'Duplex B2',    'L02', 110, N'Tầng 21',   4, 11000000000),
 ('CH05', N'Shophouse S1', 'L04',  90, N'Tầng trệt', 2, 1500000),   -- biên dưới 1.500.000
 ('CH06', N'Shophouse S2', 'L08',  85, N'Tầng trệt', 2, 2000000),   -- biên trên 2.000.000, chưa bán
 ('CH07', N'Shophouse S3', 'L04',  95, N'Tầng trệt', 3, 2500000),
 ('CH08', N'Căn hộ C1',    'L05',  70, N'Tầng 5',    3, 3000000000),
 ('CH09', N'Căn hộ C2',    'L07',  45, N'Tầng 2',    2, 1200000000),
 ('CH10', N'Penthouse T1', 'L06', 130, N'Tầng 25',   4, 9000000000),
 ('CH11', N'Duplex D1',    'L09', 100, N'Tầng 18',   4, 8000000000),
 ('CH12', N'Căn hộ C3',    'L05',  70, N'Tầng 7',    4, 3500000000),
 ('CH13', N'Căn hộ C4',    'L05',  75, N'Tầng 8',    4, 3600000000);

INSERT INTO TRAGOP VALUES
 ('TG01', 'CH08', 'KH01', 'HT02', '2023-02-01',  900000000),
 ('TG02', 'CH04', 'KH02', 'HT02', '2023-02-01', 3300000000),
 ('TG03', 'CH09', 'KH03', 'HT01', '2023-02-01',  600000000),
 ('TG04', 'CH07', 'KH04', 'HT05', '2023-02-02',    1000000),
 ('TG05', 'CH05', 'KH03', 'HT02', '2022-05-10',     450000),
 ('TG06', 'CH01', 'KH06', 'HT04', '2019-03-03', 3750000000),
 ('TG07', 'CH02', 'KH06', 'HT03', '2020-04-04', 5400000000),
 ('TG08', 'CH03', 'KH02', 'HT03', '2019-08-08', 1000000000),
 ('TG09', 'CH10', 'KH05', 'HT04', '2019-09-09',  400000000),
 ('TG10', 'CH11', 'KH05', 'HT02', '2019-10-10',  500000000),  -- KH05: 400tr + 500tr = đúng 900tr (không "lớn hơn")
 ('TG11', 'CH12', 'KH07', 'HT03', '2019-01-15',  600000000),
 ('TG12', 'CH13', 'KH07', 'HT04', '2019-02-20',  400000000),
 ('TG13', 'CH09', 'KH06', 'HT01', '2018-05-05',  500000000);  -- CH09 được bán trả góp 2 lần (cùng HT01)

-- 11 studio cao cấp bán trong 2022 (L03 > 10 lượt) và 9 shophouse cao cấp (L04: 9 + TG05 = đúng 10 lượt).
DECLARE @i INT = 1, @s VARCHAR(2);
WHILE @i <= 11
BEGIN
  SET @s = RIGHT('0' + CAST(@i AS VARCHAR(2)), 2);
  INSERT INTO CANHO VALUES ('ST' + @s, N'Studio ' + @s, 'L03', 35, N'Tầng ' + @s, 1, 2000000000);
  INSERT INTO TRAGOP VALUES ('TS' + @s, 'ST' + @s, 'KH08', 'HT01', DATEFROMPARTS(2022, @i, 1), 600000000);
  IF @i <= 9
  BEGIN
    INSERT INTO CANHO VALUES ('SH' + @s, N'Shophouse K' + @s, 'L04', 80, N'Khối đế', 2, 5000000000);  -- đúng 80m2: không "trên 80"
    INSERT INTO TRAGOP VALUES ('TH' + @s, 'SH' + @s, 'KH01', 'HT05', DATEFROMPARTS(2022, @i, 15), 2000000000);
  END
  SET @i += 1;
END
