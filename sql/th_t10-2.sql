-- Bài thực hành số 10 · Đề 2 · Nhân viên lái xe
-- Thi thực hành – ĐỀ 02 · Môn: Cơ sở dữ liệu · Thời gian: 60 phút
-- Lời giải tham khảo (tự soạn, không phải đáp án chính thức), đã chạy thử trên SQL Server 2025.
-- Cách dùng: mở file trong SSMS, bấm Execute (F5) chạy cả file một lần.
-- Nếu máy đã có CSDL TH10_DE2 thì xóa hoặc đổi tên CSDL cũ trước, vì câu 1 tạo CSDL mới cùng tên.
-- Các lệnh thử RBTV được bọc BEGIN TRAN … ROLLBACK nên không làm đổi dữ liệu mẫu;
-- lệnh ghi "phải bị chặn" sẽ hiện lỗi màu đỏ trong tab Messages, đó là kết quả đúng.
--
-- Ghi chú về đề:
--   • Đề mẫu trong Bài thực hành số 10 (“Một số đề thi mẫu các năm trước”). Đề không đặt tên CSDL – lời giải đặt là TH10_DE2.

-- ======================================================================
-- Câu 1 (3 điểm). Viết các câu lệnh SQL tạo các quan hệ trên với các kiểu dữ liệu mô tả trong bảng sau (tạo các ràng buộc khóa chính, khóa ngoại tương ứng):
-- ======================================================================
-- Đề cho các cột chữ kiểu varchar. Với collation mặc định, varchar không lưu được ă, ơ, ư, đ… (thành dấu ?),
-- nên file mẫu tạo CSDL với collation UTF-8 (SQL Server 2019 trở lên) để varchar lưu đúng tiếng Việt.
-- Khi đi thi chỉ cần: CREATE DATABASE TH10_DE2;
CREATE DATABASE TH10_DE2 COLLATE Vietnamese_100_CI_AS_SC_UTF8;
GO
USE TH10_DE2;
GO
CREATE TABLE PHONGBAN (
    MaPhong     char(5) PRIMARY KEY,
    TenPhong    varchar(25),
    TruongPhong char(5)
);
CREATE TABLE NHANVIEN (
    MaNV    char(5) PRIMARY KEY,
    HoTen   varchar(20),
    NgayVL  smalldatetime,
    HSLuong numeric(4,2),
    MaPhong char(5),
    FOREIGN KEY (MaPhong) REFERENCES PHONGBAN(MaPhong)
);
-- PHONGBAN.TruongPhong tham chiếu NHANVIEN, mà NHANVIEN lại tham chiếu PHONGBAN (vòng),
-- nên tạo xong cả 2 bảng rồi mới thêm khóa ngoại này
ALTER TABLE PHONGBAN ADD CONSTRAINT FK_PHONGBAN_TruongPhong
    FOREIGN KEY (TruongPhong) REFERENCES NHANVIEN(MaNV);
CREATE TABLE XE (
    MaXe      char(5) PRIMARY KEY,
    LoaiXe    varchar(20),
    SoChoNgoi int,
    NamSX     int
);
CREATE TABLE PHANCONG (
    MaPC   char(5) PRIMARY KEY,
    MaNV   char(5),
    MaXe   char(5),
    NgayDi smalldatetime,
    NgayVe smalldatetime,
    NoiDen varchar(25),
    FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV),
    FOREIGN KEY (MaXe) REFERENCES XE(MaXe)
);
GO

-- ======================================================================
-- Dữ liệu mẫu (tự tạo để chạy thử, đề không yêu cầu)
-- ======================================================================
-- Dữ liệu mẫu Tuần 10 – Đề 2 (nhân viên lái xe). Tự tạo, cố ý có ca dễ sai:
--   X05 là Toyota sản xuất đúng năm 2006 (biên); NV02 lái Toyota nhưng xe 7 chỗ;
--   NV01 (trưởng phòng) lái đủ 4 loại xe nhưng không lái đủ mọi chiếc xe; NV07 (trưởng phòng) thiếu loại Toyota;
--   NV07 chưa lái Toyota lần nào (0 lần) – xem ghi chú câu 3.3.
-- PHONGBAN và NHANVIEN tham chiếu vòng nhau: thêm phòng trước (TruongPhong = NULL), thêm nhân viên, rồi mới gán trưởng phòng.
INSERT INTO PHONGBAN VALUES ('PB01', 'Nội thành', NULL), ('PB02', 'Ngoại thành', NULL), ('PB03', 'Đường dài', NULL);

INSERT INTO NHANVIEN VALUES
('NV01', 'Nguyễn Văn Hùng', '20150101', 3.66, 'PB01'),
('NV02', 'Trần Văn Nam', '20160301', 3.00, 'PB01'),
('NV03', 'Lê Văn Tài', '20180601', 2.67, 'PB01'),
('NV04', 'Phạm Văn Đức', '20140201', 4.00, 'PB02'),
('NV05', 'Võ Văn Lợi', '20190901', 2.34, 'PB02'),
('NV06', 'Đỗ Văn Phú', '20200501', 2.34, 'PB02'),
('NV07', 'Bùi Văn Sơn', '20130101', 4.32, 'PB03'),
('NV08', 'Hồ Văn Tâm', '20210701', 2.10, 'PB03');

UPDATE PHONGBAN SET TruongPhong = CASE MaPhong WHEN 'PB01' THEN 'NV01' WHEN 'PB02' THEN 'NV04' ELSE 'NV07' END;

INSERT INTO XE VALUES
('X01', 'Toyota', 4, 2010), ('X02', 'Toyota', 7, 2015), ('X03', 'Kia', 4, 2018),
('X04', 'Ford', 16, 2005), ('X05', 'Toyota', 4, 2006), ('X06', 'Hyundai', 29, 2012);

INSERT INTO PHANCONG VALUES
('PC01', 'NV01', 'X01', '20240105', '20240106', 'Quận 1'),
('PC02', 'NV01', 'X03', '20240110', '20240110', 'Quận 3'),
('PC03', 'NV01', 'X04', '20240115', '20240116', 'Củ Chi'),
('PC04', 'NV01', 'X06', '20240120', '20240121', 'Thủ Đức'),
('PC05', 'NV02', 'X02', '20240201', '20240201', 'Quận 5'),
('PC06', 'NV03', 'X05', '20240205', '20240205', 'Quận 7'),
('PC07', 'NV04', 'X01', '20240210', '20240212', 'Vũng Tàu'),
('PC08', 'NV04', 'X02', '20240215', '20240217', 'Long An'),
('PC09', 'NV05', 'X05', '20240301', '20240302', 'Tây Ninh'),
('PC10', 'NV06', 'X01', '20240305', '20240306', 'Bình Dương'),
('PC11', 'NV06', 'X02', '20240310', '20240311', 'Đồng Nai'),
('PC12', 'NV06', 'X05', '20240315', '20240316', 'Bến Tre'),
('PC13', 'NV07', 'X03', '20240401', '20240404', 'Đà Lạt'),
('PC14', 'NV07', 'X04', '20240410', '20240413', 'Nha Trang'),
('PC15', 'NV07', 'X06', '20240420', '20240425', 'Đà Nẵng'),
('PC16', 'NV08', 'X01', '20240501', '20240503', 'Cần Thơ'),
('PC17', 'NV08', 'X02', '20240510', '20240512', 'Phan Thiết'),
('PC18', 'NV08', 'X03', '20240520', '20240522', 'Buôn Ma Thuột'),
('PC19', 'NV02', 'X01', '20240601', '20240601', 'Quận 10');
GO
GO

-- ======================================================================
-- Câu 2.1 (1.5 điểm). Năm sản xuất của xe loại Toyota phải từ năm 2006 trở về sau.
-- ======================================================================
ALTER TABLE XE ADD CONSTRAINT CK_XE_Toyota
CHECK (LoaiXe <> 'Toyota' OR NamSX >= 2006);
GO
-- Thử 1: phải chạy được – Thêm được (đúng biên 2006).
BEGIN TRAN;
INSERT INTO XE VALUES ('X90', 'Toyota', 4, 2006);
SELECT MaXe, LoaiXe, NamSX FROM XE WHERE MaXe = 'X90';
ROLLBACK;
GO
-- Thử 2: phải chạy được – Thêm được (không phải Toyota).
BEGIN TRAN;
INSERT INTO XE VALUES ('X91', 'Kia', 4, 2000);
SELECT MaXe, LoaiXe, NamSX FROM XE WHERE MaXe = 'X91';
ROLLBACK;
GO
-- Thử 3: phải bị chặn (báo lỗi)
BEGIN TRAN;
INSERT INTO XE VALUES ('X92', 'Toyota', 4, 2005);
ROLLBACK;
GO

-- ======================================================================
-- Câu 2.2 (1.5 điểm). Nhân viên thuộc phòng lái xe “Ngoại thành” chỉ được phân công lái xe loại Toyota.
-- ======================================================================
CREATE TRIGGER trg_PHANCONG_NgoaiThanh
ON PHANCONG
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN NHANVIEN nv ON nv.MaNV = i.MaNV
               JOIN PHONGBAN pb ON pb.MaPhong = nv.MaPhong
               JOIN XE x ON x.MaXe = i.MaXe
               WHERE pb.TenPhong = 'Ngoại thành'
                 AND x.LoaiXe <> 'Toyota')
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Nhân viên phòng Ngoại thành chỉ được lái xe Toyota!', 16, 1);
        RETURN;
    END
END;
GO
CREATE TRIGGER trg_XE_LoaiXe
ON XE
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN PHANCONG pc ON pc.MaXe = i.MaXe
               JOIN NHANVIEN nv ON nv.MaNV = pc.MaNV
               JOIN PHONGBAN pb ON pb.MaPhong = nv.MaPhong
               WHERE pb.TenPhong = 'Ngoại thành'
                 AND i.LoaiXe <> 'Toyota')
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Xe đang được nhân viên phòng Ngoại thành lái phải là Toyota!', 16, 1);
        RETURN;
    END
END;
GO
CREATE TRIGGER trg_NHANVIEN_MaPhong
ON NHANVIEN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN PHONGBAN pb ON pb.MaPhong = i.MaPhong
               JOIN PHANCONG pc ON pc.MaNV = i.MaNV
               JOIN XE x ON x.MaXe = pc.MaXe
               WHERE pb.TenPhong = 'Ngoại thành'
                 AND x.LoaiXe <> 'Toyota')
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Nhân viên đã lái xe khác Toyota, không chuyển sang phòng Ngoại thành được!', 16, 1);
        RETURN;
    END
END;
GO
CREATE TRIGGER trg_PHONGBAN_TenPhong
ON PHONGBAN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN NHANVIEN nv ON nv.MaPhong = i.MaPhong
               JOIN PHANCONG pc ON pc.MaNV = nv.MaNV
               JOIN XE x ON x.MaXe = pc.MaXe
               WHERE i.TenPhong = 'Ngoại thành'
                 AND x.LoaiXe <> 'Toyota')
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Phòng có nhân viên lái xe khác Toyota, không đổi tên thành Ngoại thành được!', 16, 1);
        RETURN;
    END
END;
GO
-- Bảng tầm ảnh hưởng (Thêm | Xóa | Sửa):
--   NHANVIEN     − | − | + (MaPhong)
--   PHONGBAN     − | − | + (TenPhong)
--   XE           − | − | + (LoaiXe)
--   PHANCONG     + | − | + (MaNV, MaXe)
-- Thử 1: phải chạy được – Thêm được (NV05 phòng Ngoại thành lái Toyota).
BEGIN TRAN;
INSERT INTO PHANCONG VALUES ('PC90', 'NV05', 'X02', '20240701', '20240702', 'Long An');
SELECT MaPC, MaNV, MaXe FROM PHANCONG WHERE MaPC = 'PC90';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
INSERT INTO PHANCONG VALUES ('PC91', 'NV05', 'X03', '20240701', '20240702', 'Long An');   -- X03 là Kia
ROLLBACK;
GO
-- Thử 3: phải bị chặn (báo lỗi)
BEGIN TRAN;
UPDATE XE SET LoaiXe = 'Kia' WHERE MaXe = 'X05';   -- NV05 (Ngoại thành) đang lái X05
ROLLBACK;
GO
-- Thử 4: phải bị chặn (báo lỗi)
BEGIN TRAN;
UPDATE NHANVIEN SET MaPhong = 'PB02' WHERE MaNV = 'NV07';   -- NV07 từng lái Kia, Ford, Hyundai
ROLLBACK;
GO

-- ======================================================================
-- Câu 3.1 (1.5 điểm). Tìm nhân viên (MaNV,HoTen) thuộc phòng lái xe “Nội thành” được phân công lái loại xe Toyota có số chỗ ngồi là 4.
-- ======================================================================
SELECT DISTINCT nv.MaNV, nv.HoTen
FROM NHANVIEN nv
JOIN PHONGBAN pb ON pb.MaPhong = nv.MaPhong
JOIN PHANCONG pc ON pc.MaNV = nv.MaNV
JOIN XE x ON x.MaXe = pc.MaXe
WHERE pb.TenPhong = 'Nội thành'
  AND x.LoaiXe = 'Toyota'
  AND x.SoChoNgoi = 4;
GO

-- ======================================================================
-- Câu 3.2 (1.5 điểm). Tìm nhân viên(MANV,HoTen) là trưởng phòng được phân công lái tất cả các loại xe.
-- ======================================================================
SELECT nv.MaNV, nv.HoTen
FROM NHANVIEN nv
WHERE nv.MaNV IN (SELECT TruongPhong FROM PHONGBAN)
  AND NOT EXISTS (SELECT *
                  FROM XE x
                  WHERE NOT EXISTS (SELECT *
                                    FROM PHANCONG pc
                                    JOIN XE x2 ON x2.MaXe = pc.MaXe
                                    WHERE pc.MaNV = nv.MaNV
                                      AND x2.LoaiXe = x.LoaiXe));
GO
-- Cách 2 (cùng kết quả):
SELECT nv.MaNV, nv.HoTen
FROM NHANVIEN nv
JOIN PHONGBAN pb ON pb.TruongPhong = nv.MaNV
JOIN PHANCONG pc ON pc.MaNV = nv.MaNV
JOIN XE x ON x.MaXe = pc.MaXe
GROUP BY nv.MaNV, nv.HoTen
HAVING COUNT(DISTINCT x.LoaiXe) = (SELECT COUNT(DISTINCT LoaiXe) FROM XE);
GO

-- ======================================================================
-- Câu 3.3 (1 điểm). Trong mỗi phòng ban,tìm nhân viên (MaNV,HoTen) được phân công lái ít nhất loại xe Toyota.
-- ======================================================================
SELECT nv.MaPhong, nv.MaNV, nv.HoTen
FROM NHANVIEN nv
JOIN PHANCONG pc ON pc.MaNV = nv.MaNV
JOIN XE x ON x.MaXe = pc.MaXe
WHERE x.LoaiXe = 'Toyota'
GROUP BY nv.MaPhong, nv.MaNV, nv.HoTen
HAVING COUNT(*) <= ALL (SELECT COUNT(*)
                        FROM NHANVIEN nv2
                        JOIN PHANCONG pc2 ON pc2.MaNV = nv2.MaNV
                        JOIN XE x2 ON x2.MaXe = pc2.MaXe
                        WHERE x2.LoaiXe = 'Toyota'
                          AND nv2.MaPhong = nv.MaPhong
                        GROUP BY nv2.MaNV);
GO
