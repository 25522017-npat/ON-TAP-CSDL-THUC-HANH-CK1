-- Bài thực hành số 10 · Đề 3 · Độc giả thuê sách
-- Thi thực hành – ĐỀ 03 · Môn: Cơ sở dữ liệu · Thời gian: 60 phút
-- Lời giải tham khảo (tự soạn, không phải đáp án chính thức), đã chạy thử trên SQL Server 2025.
-- Cách dùng: mở file trong SSMS, bấm Execute (F5) chạy cả file một lần.
-- Nếu máy đã có CSDL TH10_DE3 thì xóa hoặc đổi tên CSDL cũ trước, vì câu 1 tạo CSDL mới cùng tên.
-- Các lệnh thử RBTV được bọc BEGIN TRAN … ROLLBACK nên không làm đổi dữ liệu mẫu;
-- lệnh ghi "phải bị chặn" sẽ hiện lỗi màu đỏ trong tab Messages, đó là kết quả đúng.
--
-- Ghi chú về đề:
--   • Đề mẫu trong Bài thực hành số 10 (“Một số đề thi mẫu các năm trước”). Đề không đặt tên CSDL – lời giải đặt là TH10_DE3.
--   • Lược đồ của đề ghi PHIEUTHUE(MaPM, …, SoSachMuon) và CHITIET_PM(MaPM, MaSach), còn bảng kiểu dữ liệu ghi MaPT, SoSachThue và CHITIET_PT. Lời giải dùng tên theo bảng kiểu dữ liệu.

-- ======================================================================
-- Câu 1 (3 điểm). Viết các câu lệnh SQL tạo các quan hệ trên với các kiểu dữ liệu mô tả trong bảng sau (tạo các ràng buộc khóa chính, khóa ngoại tương ứng):
-- ======================================================================
-- Đề cho các cột chữ kiểu varchar. Với collation mặc định, varchar không lưu được ă, ơ, ư, đ… (thành dấu ?),
-- nên file mẫu tạo CSDL với collation UTF-8 (SQL Server 2019 trở lên) để varchar lưu đúng tiếng Việt.
-- Khi đi thi chỉ cần: CREATE DATABASE TH10_DE3;
CREATE DATABASE TH10_DE3 COLLATE Vietnamese_100_CI_AS_SC_UTF8;
GO
USE TH10_DE3;
GO
CREATE TABLE DOCGIA (
    MaDG     char(5) PRIMARY KEY,
    HoTen    varchar(30),
    NgaySinh smalldatetime,
    DiaChi   varchar(30),
    SoDT     varchar(15)
);
CREATE TABLE SACH (
    MaSach     char(5) PRIMARY KEY,
    TenSach    varchar(25),
    TheLoai    varchar(25),
    NhaXuatBan varchar(30)
);
CREATE TABLE PHIEUTHUE (
    MaPT       char(5) PRIMARY KEY,
    MaDG       char(5),
    NgayThue   smalldatetime,
    NgayTra    smalldatetime,
    SoSachThue int,
    FOREIGN KEY (MaDG) REFERENCES DOCGIA(MaDG)
);
CREATE TABLE CHITIET_PT (
    MaPT   char(5),
    MaSach char(5),
    PRIMARY KEY (MaPT, MaSach),
    FOREIGN KEY (MaPT) REFERENCES PHIEUTHUE(MaPT),
    FOREIGN KEY (MaSach) REFERENCES SACH(MaSach)
);
GO

-- ======================================================================
-- Dữ liệu mẫu (tự tạo để chạy thử, đề không yêu cầu)
-- ======================================================================
-- Dữ liệu mẫu Tuần 10 – Đề 3 (độc giả thuê sách). Tự tạo, cố ý có ca dễ sai:
--   PT02 thuê ngày 28/12/2006, trả năm 2007 (lọc năm theo ngày thuê); PT03 thuê đúng 10 ngày (biên);
--   DG01 và DG03 cùng nhiều thể loại nhất; DG04 thuê 2 sách nhưng cùng 1 thể loại.
INSERT INTO DOCGIA VALUES
('DG01', 'Nguyễn Thị Lan', '19850210', 'Quận 1, Tp.HCM', '0911000001'),
('DG02', 'Trần Văn Minh', '19900515', 'Quận 3, Tp.HCM', '0911000002'),
('DG03', 'Lê Thị Ngọc', '19881120', 'Thủ Đức, Tp.HCM', '0911000003'),
('DG04', 'Phạm Văn Quang', '19950707', 'Quận 9, Tp.HCM', '0911000004'),
('DG05', 'Hoàng Thị Thu', '20000101', 'Dĩ An, Bình Dương', '0911000005');

INSERT INTO SACH VALUES
('S01', 'Lập trình C', 'Tin học', 'Giáo dục'),
('S02', 'Cơ sở dữ liệu', 'Tin học', 'ĐHQG Tp.HCM'),
('S03', 'Đắc nhân tâm', 'Kỹ năng', 'Tổng hợp'),
('S04', 'Số đỏ', 'Văn học', 'Văn học'),
('S05', 'Tắt đèn', 'Văn học', 'Văn học'),
('S06', 'Mạng máy tính', 'Tin học', 'Giáo dục');

-- SoSachThue tính ở cuối file = số dòng chi tiết của phiếu
INSERT INTO PHIEUTHUE VALUES
('PT01', 'DG01', '20070301', '20070305', 0),
('PT02', 'DG02', '20061228', '20070105', 0),
('PT03', 'DG03', '20070510', '20070520', 0),
('PT04', 'DG01', '20080102', '20080108', 0),
('PT05', 'DG04', '20070707', '20070710', 0),
('PT06', 'DG05', '20080202', '20080205', 0),
('PT07', 'DG03', '20080303', '20080306', 0);

INSERT INTO CHITIET_PT VALUES
('PT01', 'S01'), ('PT01', 'S03'), ('PT02', 'S02'), ('PT03', 'S04'), ('PT03', 'S05'),
('PT04', 'S04'), ('PT04', 'S06'), ('PT05', 'S02'), ('PT05', 'S06'), ('PT06', 'S01'),
('PT07', 'S01'), ('PT07', 'S03');

UPDATE PHIEUTHUE SET SoSachThue = (SELECT COUNT(*) FROM CHITIET_PT c WHERE c.MaPT = PHIEUTHUE.MaPT);
GO
GO

-- ======================================================================
-- Câu 2.1 (1.5 điểm). Mỗi lần thuê sách, độc giả không được thuê quá 10 ngày.
-- ======================================================================
ALTER TABLE PHIEUTHUE ADD CONSTRAINT CK_PHIEUTHUE_10Ngay
CHECK (DATEDIFF(day, NgayThue, NgayTra) <= 10);
GO
-- Thử 1: phải chạy được – Thêm được (10 ngày).
BEGIN TRAN;
INSERT INTO PHIEUTHUE VALUES ('PT90', 'DG01', '20240101', '20240111', 0);   -- đúng 10 ngày
SELECT MaPT, DATEDIFF(day, NgayThue, NgayTra) AS SoNgay FROM PHIEUTHUE WHERE MaPT = 'PT90';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
INSERT INTO PHIEUTHUE VALUES ('PT91', 'DG01', '20240101', '20240112', 0);   -- 11 ngày
ROLLBACK;
GO

-- ======================================================================
-- Câu 2.2 (1.5 điểm). Số sách thuê trong bảng phiếu thuê bằng tổng số lần thuê sách có trong bảng chi tiết phiếu thuê.
-- ======================================================================
-- (1) Thêm/xóa/sửa chi tiết → tự tính lại SoSachThue của các phiếu liên quan
CREATE TRIGGER trg_CHITIETPT_SoSachThue
ON CHITIET_PT
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE PHIEUTHUE
    SET SoSachThue = (SELECT COUNT(*)
                      FROM CHITIET_PT c
                      WHERE c.MaPT = PHIEUTHUE.MaPT)
    WHERE MaPT IN (SELECT MaPT FROM inserted
                   UNION
                   SELECT MaPT FROM deleted);
END;
GO
-- (2) Không cho nhập/sửa tay SoSachThue khác số dòng chi tiết
CREATE TRIGGER trg_PHIEUTHUE_SoSachThue
ON PHIEUTHUE
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               WHERE i.SoSachThue <> (SELECT COUNT(*)
                                      FROM CHITIET_PT c
                                      WHERE c.MaPT = i.MaPT))
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: SoSachThue phải bằng số sách trong chi tiết phiếu thuê!', 16, 1);
        RETURN;
    END
END;
GO
-- Bảng tầm ảnh hưởng (Thêm | Xóa | Sửa):
--   PHIEUTHUE    + | − | + (SoSachThue)
--   CHITIET_PT   + | + | + (MaPT)
-- Thử 1: chạy được, kết quả mong đợi: PT02|2 – PT02: SoSachThue 1 → 2.
BEGIN TRAN;
INSERT INTO CHITIET_PT VALUES ('PT02', 'S03');
SELECT MaPT, SoSachThue FROM PHIEUTHUE WHERE MaPT = 'PT02';
ROLLBACK;
GO
-- Thử 2: chạy được, kết quả mong đợi: PT01|1 – PT01: SoSachThue 2 → 1.
BEGIN TRAN;
DELETE FROM CHITIET_PT WHERE MaPT = 'PT01' AND MaSach = 'S03';
SELECT MaPT, SoSachThue FROM PHIEUTHUE WHERE MaPT = 'PT01';
ROLLBACK;
GO
-- Thử 3: phải bị chặn (báo lỗi)
BEGIN TRAN;
UPDATE PHIEUTHUE SET SoSachThue = 5 WHERE MaPT = 'PT01';   -- PT01 chỉ có 2 sách
ROLLBACK;
GO

-- ======================================================================
-- Câu 3.1 (1.5 điểm). Tìm các độc giả (MaDG,HoTen) đã thuê sách thuộc thể loại “Tin học” trong năm 2007.
-- ======================================================================
SELECT DISTINCT dg.MaDG, dg.HoTen
FROM DOCGIA dg
JOIN PHIEUTHUE pt ON pt.MaDG = dg.MaDG
JOIN CHITIET_PT ct ON ct.MaPT = pt.MaPT
JOIN SACH s ON s.MaSach = ct.MaSach
WHERE s.TheLoai = 'Tin học'
  AND YEAR(pt.NgayThue) = 2007;
GO

-- ======================================================================
-- Câu 3.2 (1.5 điểm). Tìm các độc giả (MaDG,HoTen) đã thuê nhiều thể loại sách nhất.
-- ======================================================================
SELECT dg.MaDG, dg.HoTen
FROM DOCGIA dg
JOIN PHIEUTHUE pt ON pt.MaDG = dg.MaDG
JOIN CHITIET_PT ct ON ct.MaPT = pt.MaPT
JOIN SACH s ON s.MaSach = ct.MaSach
GROUP BY dg.MaDG, dg.HoTen
HAVING COUNT(DISTINCT s.TheLoai) >= ALL (SELECT COUNT(DISTINCT s2.TheLoai)
                                         FROM PHIEUTHUE pt2
                                         JOIN CHITIET_PT ct2 ON ct2.MaPT = pt2.MaPT
                                         JOIN SACH s2 ON s2.MaSach = ct2.MaSach
                                         GROUP BY pt2.MaDG);
GO
-- Cách 2 (cùng kết quả):
SELECT TOP 1 WITH TIES dg.MaDG, dg.HoTen
FROM DOCGIA dg
JOIN PHIEUTHUE pt ON pt.MaDG = dg.MaDG
JOIN CHITIET_PT ct ON ct.MaPT = pt.MaPT
JOIN SACH s ON s.MaSach = ct.MaSach
GROUP BY dg.MaDG, dg.HoTen
ORDER BY COUNT(DISTINCT s.TheLoai) DESC;
GO

-- ======================================================================
-- Câu 3.3 (1 điểm). Trong mỗi thể loại sách, cho biết tên sách được thuê nhiều nhất.
-- ======================================================================
SELECT s.TheLoai, s.TenSach
FROM SACH s
JOIN CHITIET_PT ct ON ct.MaSach = s.MaSach
GROUP BY s.TheLoai, s.MaSach, s.TenSach
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM SACH s2
                        JOIN CHITIET_PT ct2 ON ct2.MaSach = s2.MaSach
                        WHERE s2.TheLoai = s.TheLoai
                        GROUP BY s2.MaSach);
GO
