-- Lược đồ "Quản lý đặt vé máy bay nội địa của một hãng hàng không" (đề LT 2024-2025) + dữ liệu mẫu có ca biên.
-- Dữ liệu thỏa cả 2 RBTV câu 1.1 (SLVeKT ≥ tổng SLVeToiDa; SLVeToiDa ≥ số CTDV của loại vé).
-- Dữ liệu mẫu để tự chạy lời giải SQL trên web (lời giải tham khảo, tự soạn, đã chạy thử trên SQL Server 2025).
-- Cách dùng: mở file trong SSMS, bấm Execute (F5). File tự tạo CSDL LT_DATVE.
-- Nếu máy đã có CSDL LT_DATVE thì xóa trước: USE master; DROP DATABASE LT_DATVE;
CREATE DATABASE LT_DATVE;
GO
USE LT_DATVE;
GO
SET NOCOUNT ON;
CREATE TABLE SANBAY (MaSB CHAR(3) PRIMARY KEY, TenSB NVARCHAR(40), ThanhPho NVARCHAR(40));
CREATE TABLE CHUYENBAY (SoHieuCB VARCHAR(6) PRIMARY KEY, SBDi CHAR(3) REFERENCES SANBAY(MaSB), SBDen CHAR(3) REFERENCES SANBAY(MaSB),
  SoGioBay DECIMAL(4,2), TTKhaiThac NVARCHAR(20));
CREATE TABLE LICHBAY (MaLB VARCHAR(13) PRIMARY KEY, SoHieuCB VARCHAR(6) REFERENCES CHUYENBAY(SoHieuCB), GioDi DATETIME, GioDen DATETIME,
  LoaiMB VARCHAR(10), SLVeKT INT, TTLichBay NVARCHAR(20));
CREATE TABLE LOAIVE (MaLV CHAR(4) PRIMARY KEY, MaLB VARCHAR(13) REFERENCES LICHBAY(MaLB), HangGhe NVARCHAR(25), GiaVe BIGINT, SLVeToiDa INT);
CREATE TABLE THANHVIEN (MaTV CHAR(4) PRIMARY KEY, TenTV NVARCHAR(20), HoTV NVARCHAR(30), GioiTinh NVARCHAR(3), NgaySinh DATE,
  Email VARCHAR(40), SoDT VARCHAR(11), GiayToTT VARCHAR(12));
CREATE TABLE DATVE (MaDV CHAR(4) PRIMARY KEY, MaLB VARCHAR(13) REFERENCES LICHBAY(MaLB), MaTV CHAR(4) REFERENCES THANHVIEN(MaTV),
  ThoiGianDV DATETIME, SLVe INT DEFAULT 0, TongTienTT BIGINT DEFAULT 0, TTDatVe NVARCHAR(20));
CREATE TABLE CTDV (MaCTDV CHAR(5) PRIMARY KEY, MaDV CHAR(4) REFERENCES DATVE(MaDV), TenHK NVARCHAR(20), HoHK NVARCHAR(30), GioiTinh NVARCHAR(3),
  NgaySinh DATE, MaLV CHAR(4) REFERENCES LOAIVE(MaLV), GiaVeTT BIGINT);

INSERT INTO SANBAY VALUES
 ('SGN', N'Tân Sơn Nhất', N'TP. Hồ Chí Minh'), ('HAN', N'Nội Bài', N'Hà Nội'), ('HUI', N'Phú Bài', N'Huế'),
 ('DAD', N'Đà Nẵng', N'Đà Nẵng'), ('PQC', N'Phú Quốc', N'Kiên Giang');

INSERT INTO CHUYENBAY VALUES
 ('VN101', 'SGN', 'HAN', 2.25, N'Hằng ngày'), ('VN121', 'SGN', 'DAD', 1.25, N'Hằng ngày'),
 ('VN330', 'SGN', 'HUI', 1.50, N'246'),       ('VN602', 'HAN', 'SGN', 2.25, N'Hằng ngày'),
 ('VN155', 'DAD', 'HAN', 1.25, N'CN'),        ('VN215', 'HAN', 'HUI', 1.25, N'357'),
 ('VN901', 'SGN', 'PQC', 1.00, N'Ngừng khai thác');

INSERT INTO LICHBAY VALUES
 ('VN101-201224', 'VN101', '2024-12-20 10:30', '2024-12-20 12:45', 'A321', 10, N'Hoàn thành'),
 ('VN121-201224', 'VN121', '2024-12-20 10:30', '2024-12-20 11:45', 'A321',  8, N'Hoàn thành'),
 ('VN330-201224', 'VN330', '2024-12-20 10:35', '2024-12-20 12:05', 'A320',  4, N'Hoàn thành'),   -- lệch 5 phút
 ('VN101-080125', 'VN101', '2025-01-08 06:00', '2025-01-08 08:15', 'A321', 10, N'Chờ cất cánh'),
 ('VN121-150624', 'VN121', '2024-06-15 07:00', '2024-06-15 08:15', 'A320',  5, N'Hoàn thành'),
 ('VN121-020125', 'VN121', '2025-01-02 07:00', '2025-01-02 08:15', 'A320',  4, N'Chờ cất cánh'),
 ('VN330-100125', 'VN330', '2025-01-10 09:00', '2025-01-10 10:30', 'A320',  3, N'Chờ cất cánh'),  -- bán hết
 ('VN330-120125', 'VN330', '2025-01-12 09:00', '2025-01-12 10:30', 'A320',  4, N'Chờ cất cánh'),
 ('VN330-221224', 'VN330', '2024-12-22 11:00', '2024-12-22 12:30', 'A320',  4, N'Hoàn thành'),
 ('VN215-221224', 'VN215', '2024-12-22 11:15', '2024-12-22 12:30', 'A321',  4, N'Hoàn thành'),
 ('VN602-080125', 'VN602', '2025-01-08 08:15', '2025-01-08 10:30', 'A350',  6, N'Chờ cất cánh'),
 ('VN602-090125', 'VN602', '2025-01-09 08:15', '2025-01-09 10:30', 'A350',  6, N'Chờ cất cánh');  -- cùng giờ, khác ngày

INSERT INTO LOAIVE VALUES
 ('LV01', 'VN101-201224', N'Thương gia', 12000000, 2), ('LV02', 'VN101-201224', N'Phổ thông', 3000000, 5),
 ('LV03', 'VN101-201224', N'Phổ thông tiết kiệm', 1500000, 3),
 ('LV04', 'VN121-201224', N'Thương gia',  8000000, 2), ('LV05', 'VN121-201224', N'Phổ thông', 2000000, 6),
 ('LV06', 'VN101-080125', N'Thương gia', 10000000, 3),  -- đúng 10 triệu: không "lớn hơn 10 triệu"
 ('LV07', 'VN101-080125', N'Phổ thông',   3000000, 3), ('LV08', 'VN101-080125', N'Phổ thông tiết kiệm', 1500000, 3),
 ('LV09', 'VN121-150624', N'Thương gia',  9000000, 1), ('LV10', 'VN121-150624', N'Phổ thông', 2000000, 4),
 ('LV11', 'VN121-020125', N'Thương gia',  9000000, 1), ('LV12', 'VN121-020125', N'Phổ thông', 2000000, 3),
 ('LV13', 'VN330-100125', N'Thương gia',  7000000, 1), ('LV14', 'VN330-100125', N'Phổ thông', 1800000, 2),
 ('LV15', 'VN330-120125', N'Thương gia',  7000000, 1), ('LV16', 'VN330-120125', N'Phổ thông', 1800000, 3),
 ('LV17', 'VN330-221224', N'Phổ thông',   1800000, 4),
 ('LV18', 'VN215-221224', N'Phổ thông',   1600000, 4),
 ('LV19', 'VN602-080125', N'Thương gia', 12000000, 2), ('LV20', 'VN602-080125', N'Phổ thông', 3000000, 4),
 ('LV21', 'VN602-090125', N'Thương gia', 12000000, 2), ('LV22', 'VN602-090125', N'Phổ thông', 3000000, 4);

INSERT INTO THANHVIEN VALUES
 ('TV01', N'An',    N'Nguyễn Văn', N'Nam', '1990-12-05', 'an@mail.vn',    '0902000001', '079090000001'),
 ('TV02', N'Bình',  N'Trần Thị',   N'Nữ',  '1995-12-31', 'binh@mail.vn',  '0902000002', '079195000002'),
 ('TV03', N'Cường', N'Lê Văn',     N'Nam', '1988-03-10', 'cuong@mail.vn', '0902000003', '079088000003'),
 ('TV04', N'Dung',  N'Phạm Thị',   N'Nữ',  '2000-11-30', 'dung@mail.vn',  '0902000004', 'C1234567'),
 ('TV05', N'Hải',   N'Đỗ Minh',    N'Nam', '1979-07-07', 'hai@mail.vn',   '0902000005', '079079000005'),
 ('TV06', N'Giang', N'Võ Thị',     N'Nữ',  '1992-01-01', 'giang@mail.vn', '0902000006', '079192000006');

INSERT INTO DATVE (MaDV, MaLB, MaTV, ThoiGianDV, TTDatVe) VALUES
 ('DV01', 'VN101-201224', 'TV01', '2024-12-01 09:00', N'Đã thanh toán'),
 ('DV02', 'VN101-201224', 'TV02', '2024-12-02 09:00', N'Chưa thanh toán'),
 ('DV03', 'VN121-201224', 'TV03', '2024-11-20 09:00', N'Đã thanh toán'),
 ('DV04', 'VN121-201224', 'TV04', '2024-12-05 09:00', N'Đã thanh toán'),
 ('DV05', 'VN121-150624', 'TV05', '2024-05-01 09:00', N'Đã thanh toán'),
 ('DV06', 'VN121-020125', 'TV01', '2024-12-28 09:00', N'Đã thanh toán'),
 ('DV07', 'VN121-020125', 'TV02', '2025-01-01 09:00', N'Đã thanh toán'),
 ('DV08', 'VN101-080125', 'TV03', '2024-12-20 09:00', N'Đã thanh toán'),    -- đủ 3 loại vé, đã thanh toán
 ('DV09', 'VN101-080125', 'TV04', '2024-12-21 09:00', N'Chưa thanh toán'),  -- đủ 3 loại nhưng chưa thanh toán
 ('DV10', 'VN101-080125', 'TV05', '2024-12-22 09:00', N'Đã thanh toán'),    -- thiếu LV08
 ('DV11', 'VN101-080125', 'TV05', '2024-12-23 09:00', N'Đã thanh toán'),    -- LV08 ở lần đặt khác
 ('DV12', 'VN330-100125', 'TV06', '2025-01-02 09:00', N'Đã thanh toán'),
 ('DV13', 'VN330-120125', 'TV04', '2025-01-05 09:00', N'Đã thanh toán'),
 ('DV14', 'VN330-221224', 'TV02', '2024-12-10 09:00', N'Đã thanh toán'),
 ('DV15', 'VN215-221224', 'TV06', '2024-12-11 09:00', N'Đã thanh toán'),
 ('DV16', 'VN602-080125', 'TV01', '2024-12-15 09:00', N'Đã thanh toán'),
 ('DV17', 'VN602-080125', 'TV02', '2024-12-16 09:00', N'Hủy'),
 ('DV18', 'VN602-080125', 'TV06', '2024-12-17 09:00', N'Đã thanh toán'),
 ('DV19', 'VN602-090125', 'TV06', '2024-12-18 09:00', N'Đã thanh toán');

INSERT INTO CTDV (MaCTDV, MaDV, TenHK, HoHK, GioiTinh, NgaySinh, MaLV) VALUES
 ('C0101', 'DV01', N'An', N'Nguyễn Văn', N'Nam', '1990-12-05', 'LV01'), ('C0102', 'DV01', N'Hoa', N'Nguyễn Thị', N'Nữ', '1992-02-02', 'LV02'),
 ('C0201', 'DV02', N'Bình', N'Trần Thị', N'Nữ', '1995-12-31', 'LV01'), ('C0202', 'DV02', N'Nam', N'Trần Văn', N'Nam', '1994-04-04', 'LV02'),
 ('C0301', 'DV03', N'Cường', N'Lê Văn', N'Nam', '1988-03-10', 'LV04'), ('C0302', 'DV03', N'Lan', N'Lê Thị', N'Nữ', '1990-05-05', 'LV05'),
 ('C0401', 'DV04', N'Dung', N'Phạm Thị', N'Nữ', '2000-11-30', 'LV05'), ('C0402', 'DV04', N'Tú', N'Phạm Văn', N'Nam', '1998-06-06', 'LV05'),
 ('C0501', 'DV05', N'Hải', N'Đỗ Minh', N'Nam', '1979-07-07', 'LV09'), ('C0502', 'DV05', N'Mai', N'Đỗ Thị', N'Nữ', '1981-08-08', 'LV10'),
 ('C0503', 'DV05', N'Khôi', N'Đỗ Minh', N'Nam', '2010-09-09', 'LV10'),
 ('C0601', 'DV06', N'An', N'Nguyễn Văn', N'Nam', '1990-12-05', 'LV12'),
 ('C0701', 'DV07', N'Bình', N'Trần Thị', N'Nữ', '1995-12-31', 'LV11'), ('C0702', 'DV07', N'Nam', N'Trần Văn', N'Nam', '1994-04-04', 'LV12'),
 ('C0801', 'DV08', N'Cường', N'Lê Văn', N'Nam', '1988-03-10', 'LV06'), ('C0802', 'DV08', N'Lan', N'Lê Thị', N'Nữ', '1990-05-05', 'LV07'),
 ('C0803', 'DV08', N'Bảo', N'Lê Gia', N'Nam', '2015-01-01', 'LV08'),
 ('C0901', 'DV09', N'Dung', N'Phạm Thị', N'Nữ', '2000-11-30', 'LV06'), ('C0902', 'DV09', N'Tú', N'Phạm Văn', N'Nam', '1998-06-06', 'LV07'),
 ('C0903', 'DV09', N'Vy', N'Phạm Thị', N'Nữ', '2003-03-03', 'LV08'),
 ('C1001', 'DV10', N'Hải', N'Đỗ Minh', N'Nam', '1979-07-07', 'LV06'), ('C1002', 'DV10', N'Mai', N'Đỗ Thị', N'Nữ', '1981-08-08', 'LV07'),
 ('C1101', 'DV11', N'Khôi', N'Đỗ Minh', N'Nam', '2010-09-09', 'LV08'),
 ('C1201', 'DV12', N'Giang', N'Võ Thị', N'Nữ', '1992-01-01', 'LV13'), ('C1202', 'DV12', N'Phúc', N'Võ Văn', N'Nam', '1990-10-10', 'LV14'),
 ('C1203', 'DV12', N'Linh', N'Võ Thị', N'Nữ', '2012-12-12', 'LV14'),
 ('C1301', 'DV13', N'Dung', N'Phạm Thị', N'Nữ', '2000-11-30', 'LV15'), ('C1302', 'DV13', N'Tú', N'Phạm Văn', N'Nam', '1998-06-06', 'LV16'),
 ('C1401', 'DV14', N'Bình', N'Trần Thị', N'Nữ', '1995-12-31', 'LV17'), ('C1402', 'DV14', N'Nam', N'Trần Văn', N'Nam', '1994-04-04', 'LV17'),
 ('C1403', 'DV14', N'Hà', N'Trần Thu', N'Nữ', '1970-01-01', 'LV17'), ('C1404', 'DV14', N'Quang', N'Trần Văn', N'Nam', '1968-02-02', 'LV17'),
 ('C1501', 'DV15', N'Giang', N'Võ Thị', N'Nữ', '1992-01-01', 'LV18'), ('C1502', 'DV15', N'Phúc', N'Võ Văn', N'Nam', '1990-10-10', 'LV18'),
 ('C1601', 'DV16', N'An', N'Nguyễn Văn', N'Nam', '1990-12-05', 'LV19'), ('C1602', 'DV16', N'Hoa', N'Nguyễn Thị', N'Nữ', '1992-02-02', 'LV20'),
 ('C1701', 'DV17', N'Bình', N'Trần Thị', N'Nữ', '1995-12-31', 'LV19'), ('C1702', 'DV17', N'Nam', N'Trần Văn', N'Nam', '1994-04-04', 'LV20'),
 ('C1801', 'DV18', N'Giang', N'Võ Thị', N'Nữ', '1992-01-01', 'LV20'),
 ('C1901', 'DV19', N'Giang', N'Võ Thị', N'Nữ', '1992-01-01', 'LV21'), ('C1902', 'DV19', N'Phúc', N'Võ Văn', N'Nam', '1990-10-10', 'LV22');

-- Giá thực tế = giá mở bán; SLVe và TongTienTT tính từ chi tiết (thuộc tính tổng hợp).
UPDATE CT SET GiaVeTT = LV.GiaVe FROM CTDV CT JOIN LOAIVE LV ON CT.MaLV = LV.MaLV;
UPDATE DV SET SLVe = (SELECT COUNT(*) FROM CTDV CT WHERE CT.MaDV = DV.MaDV),
              TongTienTT = (SELECT ISNULL(SUM(GiaVeTT), 0) FROM CTDV CT WHERE CT.MaDV = DV.MaDV)
FROM DATVE DV;
