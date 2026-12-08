-- Bài thực hành số 10 · Đề 1 · Tác giả – sách – phát hành
-- Thi thực hành – ĐỀ 01 · Môn: Cơ sở dữ liệu · Thời gian: 60 phút
-- Lời giải tham khảo (tự soạn, không phải đáp án chính thức), đã chạy thử trên SQL Server 2025.
-- Cách dùng: mở file trong SSMS, bấm Execute (F5) chạy cả file một lần.
-- Nếu máy đã có CSDL TH10_DE1 thì xóa hoặc đổi tên CSDL cũ trước, vì câu 1 tạo CSDL mới cùng tên.
-- Các lệnh thử RBTV được bọc BEGIN TRAN … ROLLBACK nên không làm đổi dữ liệu mẫu;
-- lệnh ghi "phải bị chặn" sẽ hiện lỗi màu đỏ trong tab Messages, đó là kết quả đúng.
--
-- Ghi chú về đề:
--   • Đề mẫu trong Bài thực hành số 10 (“Một số đề thi mẫu các năm trước”). Đề không đặt tên CSDL – lời giải đặt là TH10_DE1.

-- ======================================================================
-- Câu 1 (3 điểm). Viết các câu lệnh SQL tạo các quan hệ trên với các kiểu dữ liệu mô tả trong bảng sau (tạo các ràng buộc khóa chính, khóa ngoại tương ứng):
-- ======================================================================
-- Đề cho các cột chữ kiểu varchar. Với collation mặc định, varchar không lưu được ă, ơ, ư, đ… (thành dấu ?),
-- nên file mẫu tạo CSDL với collation UTF-8 (SQL Server 2019 trở lên) để varchar lưu đúng tiếng Việt.
-- Khi đi thi chỉ cần: CREATE DATABASE TH10_DE1;
CREATE DATABASE TH10_DE1 COLLATE Vietnamese_100_CI_AS_SC_UTF8;
GO
USE TH10_DE1;
GO
CREATE TABLE TACGIA (
    MaTG   char(5) PRIMARY KEY,
    HoTen  varchar(20),
    DiaChi varchar(50),
    NgSinh smalldatetime,
    SoDT   varchar(15)
);
CREATE TABLE SACH (
    MaSach  char(5) PRIMARY KEY,
    TenSach varchar(25),
    TheLoai varchar(25)
);
CREATE TABLE TACGIA_SACH (
    MaTG   char(5),
    MaSach char(5),
    PRIMARY KEY (MaTG, MaSach),
    FOREIGN KEY (MaTG) REFERENCES TACGIA(MaTG),
    FOREIGN KEY (MaSach) REFERENCES SACH(MaSach)
);
CREATE TABLE PHATHANH (
    MaPH       char(5) PRIMARY KEY,
    MaSach     char(5),
    NgayPH     smalldatetime,
    SoLuong    int,
    NhaXuatBan varchar(20),
    FOREIGN KEY (MaSach) REFERENCES SACH(MaSach)
);
GO

-- ======================================================================
-- Dữ liệu mẫu (tự tạo để chạy thử, đề không yêu cầu)
-- ======================================================================
-- Dữ liệu mẫu Tuần 10 – Đề 1 (tác giả, sách, phát hành). Tự tạo, cố ý có ca dễ sai:
--   S06 do NXB Trẻ phát hành nhưng không phải 'Văn học'; Giáo dục phát hành 2 sách cùng 1 thể loại;
--   NXB Trẻ và Kim Đồng cùng nhiều thể loại nhất; ở Kim Đồng có 2 tác giả hòa nhau.
INSERT INTO TACGIA VALUES
('TG01', 'Nguyễn Nhật Ánh', 'Tp.HCM', '19550507', '0901111111'),
('TG02', 'Tô Hoài', 'Hà Nội', '19200927', '0902222222'),
('TG03', 'Nam Cao', 'Hà Nam', '19151029', '0903333333'),
('TG04', 'Phạm Văn Bình', 'Đà Nẵng', '19800315', '0904444444'),
('TG05', 'Lê Minh Quốc', 'Tp.HCM', '19700101', '0905555555');

INSERT INTO SACH VALUES
('S01', 'Mắt biếc', 'Văn học'),
('S02', 'Dế Mèn phiêu lưu ký', 'Văn học'),
('S03', 'Toán 12', 'Giáo khoa'),
('S04', 'Tiếng Việt 5', 'Giáo khoa'),
('S05', 'Chí Phèo', 'Văn học'),
('S06', 'Kỹ năng giao tiếp', 'Kỹ năng'),
('S07', 'Thám tử nhí', 'Truyện tranh');

INSERT INTO TACGIA_SACH VALUES
('TG01', 'S01'), ('TG02', 'S02'), ('TG05', 'S03'), ('TG05', 'S04'),
('TG03', 'S05'), ('TG04', 'S06'), ('TG04', 'S07');

INSERT INTO PHATHANH VALUES
('PH01', 'S01', '20190110', 1000, 'Trẻ'),
('PH02', 'S01', '20200505', 2000, 'Trẻ'),
('PH03', 'S02', '20180601', 1500, 'Kim Đồng'),
('PH04', 'S03', '20210801', 5000, 'Giáo dục'),
('PH05', 'S04', '20210815', 4000, 'Giáo dục'),
('PH06', 'S05', '20190303', 800, 'Trẻ'),
('PH07', 'S06', '20220202', 1200, 'Trẻ'),
('PH08', 'S02', '20210909', 1000, 'Kim Đồng'),
('PH09', 'S05', '20221010', 600, 'Văn học'),
('PH10', 'S01', '20230101', 500, 'Kim Đồng'),
('PH11', 'S07', '20200101', 3000, 'Kim Đồng'),
('PH12', 'S07', '20210601', 2500, 'Kim Đồng');
GO
GO

-- ======================================================================
-- Câu 2.1 (1.5 điểm). Ngày phát hành sách phải lớn hơn ngày sinh của tác giả.
-- ======================================================================
CREATE TRIGGER trg_PHATHANH_NgayPH
ON PHATHANH
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN TACGIA_SACH ts ON ts.MaSach = i.MaSach
               JOIN TACGIA tg ON tg.MaTG = ts.MaTG
               WHERE i.NgayPH <= tg.NgSinh)
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Ngày phát hành phải lớn hơn ngày sinh của tác giả!', 16, 1);
        RETURN;
    END
END;
GO
CREATE TRIGGER trg_TACGIA_NgSinh
ON TACGIA
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN TACGIA_SACH ts ON ts.MaTG = i.MaTG
               JOIN PHATHANH ph ON ph.MaSach = ts.MaSach
               WHERE ph.NgayPH <= i.NgSinh)
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Tác giả đã có sách phát hành trước ngày sinh mới!', 16, 1);
        RETURN;
    END
END;
GO
CREATE TRIGGER trg_TACGIASACH_NgayPH
ON TACGIA_SACH
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN TACGIA tg ON tg.MaTG = i.MaTG
               JOIN PHATHANH ph ON ph.MaSach = i.MaSach
               WHERE ph.NgayPH <= tg.NgSinh)
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Sách đã phát hành trước ngày sinh của tác giả!', 16, 1);
        RETURN;
    END
END;
GO
-- Bảng tầm ảnh hưởng (Thêm | Xóa | Sửa):
--   TACGIA       − | − | + (NgSinh)
--   TACGIA_SACH  + | − | + (MaTG, MaSach)
--   PHATHANH     + | − | + (NgayPH, MaSach)
-- Thử 1: phải chạy được – Thêm được.
BEGIN TRAN;
INSERT INTO PHATHANH VALUES ('PH90', 'S01', '20240101', 100, 'Trẻ');
SELECT MaPH, NgayPH FROM PHATHANH WHERE MaPH = 'PH90';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
INSERT INTO PHATHANH VALUES ('PH91', 'S02', '19100101', 100, 'Kim Đồng');   -- Tô Hoài sinh 1920
ROLLBACK;
GO
-- Thử 3: phải bị chặn (báo lỗi)
BEGIN TRAN;
UPDATE TACGIA SET NgSinh = '20250101' WHERE MaTG = 'TG01';
ROLLBACK;
GO

-- ======================================================================
-- Câu 2.2 (1.5 điểm). Sách thuộc thể loại “Giáo khoa” chỉ do nhà xuất bản “Giáo dục” phát hành.
-- ======================================================================
CREATE TRIGGER trg_PHATHANH_GiaoKhoa
ON PHATHANH
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN SACH s ON s.MaSach = i.MaSach
               WHERE s.TheLoai = 'Giáo khoa'
                 AND i.NhaXuatBan <> 'Giáo dục')
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Sách giáo khoa chỉ do NXB Giáo dục phát hành!', 16, 1);
        RETURN;
    END
END;
GO
CREATE TRIGGER trg_SACH_TheLoai
ON SACH
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN PHATHANH ph ON ph.MaSach = i.MaSach
               WHERE i.TheLoai = 'Giáo khoa'
                 AND ph.NhaXuatBan <> 'Giáo dục')
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Sách đã được NXB khác phát hành, không thể đổi sang Giáo khoa!', 16, 1);
        RETURN;
    END
END;
GO
-- Bảng tầm ảnh hưởng (Thêm | Xóa | Sửa):
--   SACH         − | − | + (TheLoai)
--   PHATHANH     + | − | + (NhaXuatBan, MaSach)
-- Thử 1: phải chạy được – Thêm được.
BEGIN TRAN;
INSERT INTO PHATHANH VALUES ('PH92', 'S03', '20240101', 100, 'Giáo dục');
SELECT MaPH, NhaXuatBan FROM PHATHANH WHERE MaPH = 'PH92';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
INSERT INTO PHATHANH VALUES ('PH93', 'S03', '20240101', 100, 'Trẻ');
ROLLBACK;
GO
-- Thử 3: phải bị chặn (báo lỗi)
BEGIN TRAN;
UPDATE SACH SET TheLoai = 'Giáo khoa' WHERE MaSach = 'S01';   -- S01 do NXB Trẻ phát hành
ROLLBACK;
GO

-- ======================================================================
-- Câu 3.1 (1.5 điểm). Tìm tác giả (MaTG,HoTen,SoDT) của những quyển sách thuộc thể loại “Văn học” do nhà xuất bản Trẻ phát hành.
-- ======================================================================
SELECT DISTINCT tg.MaTG, tg.HoTen, tg.SoDT
FROM TACGIA tg
JOIN TACGIA_SACH ts ON ts.MaTG = tg.MaTG
JOIN SACH s ON s.MaSach = ts.MaSach
JOIN PHATHANH ph ON ph.MaSach = s.MaSach
WHERE s.TheLoai = 'Văn học'
  AND ph.NhaXuatBan = 'Trẻ';
GO

-- ======================================================================
-- Câu 3.2 (1.5 điểm). Tìm nhà xuất bản phát hành nhiều thể loại sách nhất.
-- ======================================================================
SELECT ph.NhaXuatBan
FROM PHATHANH ph
JOIN SACH s ON s.MaSach = ph.MaSach
GROUP BY ph.NhaXuatBan
HAVING COUNT(DISTINCT s.TheLoai) >= ALL (SELECT COUNT(DISTINCT s2.TheLoai)
                                         FROM PHATHANH ph2
                                         JOIN SACH s2 ON s2.MaSach = ph2.MaSach
                                         GROUP BY ph2.NhaXuatBan);
GO
-- Cách 2 (cùng kết quả):
SELECT TOP 1 WITH TIES ph.NhaXuatBan
FROM PHATHANH ph
JOIN SACH s ON s.MaSach = ph.MaSach
GROUP BY ph.NhaXuatBan
ORDER BY COUNT(DISTINCT s.TheLoai) DESC;
GO

-- ======================================================================
-- Câu 3.3 (1 điểm). Trong mỗi nhà xuất bản, tìm tác giả (MaTG,HoTen) có số lần phát hành nhiều sách nhất.
-- ======================================================================
SELECT ph.NhaXuatBan, tg.MaTG, tg.HoTen
FROM PHATHANH ph
JOIN TACGIA_SACH ts ON ts.MaSach = ph.MaSach
JOIN TACGIA tg ON tg.MaTG = ts.MaTG
GROUP BY ph.NhaXuatBan, tg.MaTG, tg.HoTen
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM PHATHANH ph2
                        JOIN TACGIA_SACH ts2 ON ts2.MaSach = ph2.MaSach
                        WHERE ph2.NhaXuatBan = ph.NhaXuatBan
                        GROUP BY ts2.MaTG);
GO
