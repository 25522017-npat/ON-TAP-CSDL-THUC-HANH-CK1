-- Bài thực hành số 10 · Đề 4 · Khách hàng thuê băng đĩa
-- Thi thực hành – ĐỀ 04 · Môn: Cơ sở dữ liệu · Thời gian: 60 phút
-- Lời giải tham khảo (tự soạn, không phải đáp án chính thức), đã chạy thử trên SQL Server 2025.
-- Cách dùng: mở file trong SSMS, bấm Execute (F5) chạy cả file một lần.
-- Nếu máy đã có CSDL TH10_DE4 thì xóa hoặc đổi tên CSDL cũ trước, vì câu 1 tạo CSDL mới cùng tên.
-- Các lệnh thử RBTV được bọc BEGIN TRAN … ROLLBACK nên không làm đổi dữ liệu mẫu;
-- lệnh ghi "phải bị chặn" sẽ hiện lỗi màu đỏ trong tab Messages, đó là kết quả đúng.
--
-- Ghi chú về đề:
--   • Đề mẫu trong Bài thực hành số 10 (“Một số đề thi mẫu các năm trước”). Đề không đặt tên CSDL – lời giải đặt là TH10_DE4.
--   • Lược đồ của đề ghi PHIEUTHUE(MaPM, …, Soluongmuon) và CHITIET_PM(MaPM, MaBD), còn bảng kiểu dữ liệu ghi MaPT và Soluongthue (và diễn giải MaKH là “Mã độc giả”). Lời giải dùng tên theo bảng kiểu dữ liệu.
--   • Câu 3.1, 3.2 ghi (MaDG, HoTen) cho khách hàng – lời giải hiểu là (MaKH, HoTen).

-- ======================================================================
-- Câu 1 (3 điểm). Viết các câu lệnh SQL tạo các quan hệ trên với các kiểu dữ liệu mô tả trong bảng sau (tạo các ràng buộc khóa chính, khóa ngoại tương ứng):
-- ======================================================================
-- Đề cho các cột chữ kiểu varchar. Với collation mặc định, varchar không lưu được ă, ơ, ư, đ… (thành dấu ?),
-- nên file mẫu tạo CSDL với collation UTF-8 (SQL Server 2019 trở lên) để varchar lưu đúng tiếng Việt.
-- Khi đi thi chỉ cần: CREATE DATABASE TH10_DE4;
CREATE DATABASE TH10_DE4 COLLATE Vietnamese_100_CI_AS_SC_UTF8;
GO
USE TH10_DE4;
GO
CREATE TABLE KHACHHANG (
    MaKH   char(5) PRIMARY KEY,
    HoTen  varchar(30),
    DiaChi varchar(30),
    SoDT   varchar(15),
    LoaiKH varchar(10)
);
CREATE TABLE BANG_DIA (
    MaBD    char(5) PRIMARY KEY,
    TenBD   varchar(25),
    TheLoai varchar(25)
);
CREATE TABLE PHIEUTHUE (
    MaPT        char(5) PRIMARY KEY,
    MaKH        char(5),
    NgayThue    smalldatetime,
    NgayTra     smalldatetime,
    Soluongthue int,
    FOREIGN KEY (MaKH) REFERENCES KHACHHANG(MaKH)
);
CREATE TABLE CHITIET_PM (
    MaPT char(5),
    MaBD char(5),
    PRIMARY KEY (MaPT, MaBD),
    FOREIGN KEY (MaPT) REFERENCES PHIEUTHUE(MaPT),
    FOREIGN KEY (MaBD) REFERENCES BANG_DIA(MaBD)
);
GO

-- ======================================================================
-- Dữ liệu mẫu (tự tạo để chạy thử, đề không yêu cầu)
-- ======================================================================
-- Dữ liệu mẫu Tuần 10 – Đề 4 (khách hàng thuê băng đĩa). Tự tạo, cố ý có ca dễ sai:
--   KH02 thuê phim tình cảm nhưng phiếu chỉ 2 đĩa; KH04 (Thường) thuê đúng 5 đĩa (biên, vẫn hợp lệ);
--   KH01 và KH03 (VIP) cùng thuê nhiều nhất (KH03 qua 2 phiếu); nhiều thể loại có người hòa nhau.
-- Soluongthue = số dòng chi tiết của phiếu.
INSERT INTO KHACHHANG VALUES
('KH01', 'Nguyễn Văn An', 'Quận 1, Tp.HCM', '0922000001', 'VIP'),
('KH02', 'Trần Thị Bé', 'Quận 3, Tp.HCM', '0922000002', 'Thường'),
('KH03', 'Lê Văn Cảnh', 'Thủ Đức, Tp.HCM', '0922000003', 'VIP'),
('KH04', 'Phạm Thị Duyên', 'Quận 9, Tp.HCM', '0922000004', 'Thường'),
('KH05', 'Hoàng Văn Đạt', 'Quận 7, Tp.HCM', '0922000005', 'VIP');

INSERT INTO BANG_DIA VALUES
('BD01', 'Trái tim mùa thu', 'phim tình cảm'),
('BD02', 'Hương ga', 'phim hành động'),
('BD03', 'Doraemon', 'phim hoạt hình'),
('BD04', 'Paris By Night 100', 'ca nhạc'),
('BD05', 'Mắt biếc', 'phim tình cảm'),
('BD06', 'Hai Phượng', 'phim hành động'),
('BD07', 'Conan', 'phim hoạt hình'),
('BD08', 'Asia 80', 'ca nhạc');

INSERT INTO PHIEUTHUE VALUES
('PT01', 'KH01', '20240105', '20240110', 6),
('PT02', 'KH02', '20240201', '20240203', 2),
('PT03', 'KH03', '20240301', '20240305', 4),
('PT04', 'KH04', '20240401', '20240404', 5),
('PT05', 'KH05', '20240501', '20240502', 1),
('PT06', 'KH03', '20240601', '20240603', 2);

INSERT INTO CHITIET_PM VALUES
('PT01', 'BD01'), ('PT01', 'BD02'), ('PT01', 'BD03'), ('PT01', 'BD04'), ('PT01', 'BD05'), ('PT01', 'BD06'),
('PT02', 'BD01'), ('PT02', 'BD03'),
('PT03', 'BD05'), ('PT03', 'BD07'), ('PT03', 'BD08'), ('PT03', 'BD02'),
('PT04', 'BD03'), ('PT04', 'BD07'), ('PT04', 'BD04'), ('PT04', 'BD06'), ('PT04', 'BD08'),
('PT05', 'BD01'),
('PT06', 'BD01'), ('PT06', 'BD06');
GO
GO

-- ======================================================================
-- Câu 2.1 (1.5 điểm). Thể loại băng đĩa chỉ thuộc các thể loại sau “ca nhạc”, “phim hành động”, “phim tình cảm”, “phim hoạt hình”.
-- ======================================================================
ALTER TABLE BANG_DIA ADD CONSTRAINT CK_BANGDIA_TheLoai
CHECK (TheLoai IN ('ca nhạc', 'phim hành động', 'phim tình cảm', 'phim hoạt hình'));
GO
-- Thử 1: phải chạy được – Thêm được.
BEGIN TRAN;
INSERT INTO BANG_DIA VALUES ('BD90', 'Thúy Nga 99', 'ca nhạc');
SELECT MaBD, TheLoai FROM BANG_DIA WHERE MaBD = 'BD90';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
INSERT INTO BANG_DIA VALUES ('BD91', 'Ma da', 'phim kinh dị');
ROLLBACK;
GO

-- ======================================================================
-- Câu 2.2 (1.5 điểm). Chỉ những khách hàng thuộc loại VIP mới được thuê với số lượng băng đĩa trên 5.
-- ======================================================================
CREATE TRIGGER trg_PHIEUTHUE_VIP
ON PHIEUTHUE
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN KHACHHANG kh ON kh.MaKH = i.MaKH
               WHERE i.Soluongthue > 5
                 AND ISNULL(kh.LoaiKH, '') <> 'VIP')
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Chỉ khách VIP mới được thuê trên 5 băng đĩa!', 16, 1);
        RETURN;
    END
END;
GO
CREATE TRIGGER trg_KHACHHANG_LoaiKH
ON KHACHHANG
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN PHIEUTHUE pt ON pt.MaKH = i.MaKH
               WHERE pt.Soluongthue > 5
                 AND ISNULL(i.LoaiKH, '') <> 'VIP')
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Khách đã có phiếu thuê trên 5 băng đĩa, không hạ khỏi VIP được!', 16, 1);
        RETURN;
    END
END;
GO
-- Bảng tầm ảnh hưởng (Thêm | Xóa | Sửa):
--   KHACHHANG    − | − | + (LoaiKH)
--   PHIEUTHUE    + | − | + (Soluongthue, MaKH)
-- Thử 1: phải chạy được – Thêm được (KH01 là VIP).
BEGIN TRAN;
INSERT INTO PHIEUTHUE VALUES ('PT90', 'KH01', '20240701', '20240705', 6);
SELECT MaPT, MaKH, Soluongthue FROM PHIEUTHUE WHERE MaPT = 'PT90';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
INSERT INTO PHIEUTHUE VALUES ('PT91', 'KH02', '20240701', '20240705', 6);   -- KH02 loại Thường
ROLLBACK;
GO
-- Thử 3: phải bị chặn (báo lỗi)
BEGIN TRAN;
UPDATE KHACHHANG SET LoaiKH = 'Thường' WHERE MaKH = 'KH01';   -- KH01 có phiếu 6 đĩa
ROLLBACK;
GO

-- ======================================================================
-- Câu 3.1 (1.5 điểm). Tìm các khách hàng (MaDG,HoTen) đã thuê băng đĩa thuộc thể loại phim “Tình cảm” có số lượng thuê lớn hơn 3.
-- ======================================================================
SELECT DISTINCT kh.MaKH, kh.HoTen
FROM KHACHHANG kh
JOIN PHIEUTHUE pt ON pt.MaKH = kh.MaKH
JOIN CHITIET_PM ct ON ct.MaPT = pt.MaPT
JOIN BANG_DIA bd ON bd.MaBD = ct.MaBD
WHERE bd.TheLoai = 'phim tình cảm'
  AND pt.Soluongthue > 3;
GO

-- ======================================================================
-- Câu 3.2 (1.5 điểm). Tìm các khách hàng(MaDG,HoTen) thuộc loại VIP đã thuê nhiều băng đĩa nhất.
-- ======================================================================
SELECT kh.MaKH, kh.HoTen
FROM KHACHHANG kh
JOIN PHIEUTHUE pt ON pt.MaKH = kh.MaKH
WHERE kh.LoaiKH = 'VIP'
GROUP BY kh.MaKH, kh.HoTen
HAVING SUM(pt.Soluongthue) >= ALL (SELECT SUM(pt2.Soluongthue)
                                   FROM PHIEUTHUE pt2
                                   JOIN KHACHHANG kh2 ON kh2.MaKH = pt2.MaKH
                                   WHERE kh2.LoaiKH = 'VIP'
                                   GROUP BY pt2.MaKH);
GO
-- Cách 2 (cùng kết quả):
SELECT kh.MaKH, kh.HoTen
FROM KHACHHANG kh
JOIN PHIEUTHUE pt ON pt.MaKH = kh.MaKH
JOIN CHITIET_PM ct ON ct.MaPT = pt.MaPT
WHERE kh.LoaiKH = 'VIP'
GROUP BY kh.MaKH, kh.HoTen
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM PHIEUTHUE pt2
                        JOIN CHITIET_PM ct2 ON ct2.MaPT = pt2.MaPT
                        JOIN KHACHHANG kh2 ON kh2.MaKH = pt2.MaKH
                        WHERE kh2.LoaiKH = 'VIP'
                        GROUP BY pt2.MaKH);
GO

-- ======================================================================
-- Câu 3.3 (1 điểm). Trong mỗi thể loại băng đĩa, cho biết tên khách hàng nào đã thuê nhiều băng đĩa nhất.
-- ======================================================================
SELECT bd.TheLoai, kh.HoTen
FROM KHACHHANG kh
JOIN PHIEUTHUE pt ON pt.MaKH = kh.MaKH
JOIN CHITIET_PM ct ON ct.MaPT = pt.MaPT
JOIN BANG_DIA bd ON bd.MaBD = ct.MaBD
GROUP BY bd.TheLoai, kh.MaKH, kh.HoTen
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM PHIEUTHUE pt2
                        JOIN CHITIET_PM ct2 ON ct2.MaPT = pt2.MaPT
                        JOIN BANG_DIA bd2 ON bd2.MaBD = ct2.MaBD
                        WHERE bd2.TheLoai = bd.TheLoai
                        GROUP BY pt2.MaKH);
GO
