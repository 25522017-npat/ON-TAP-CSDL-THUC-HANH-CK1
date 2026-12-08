-- 2023-2024 · Đề số 2 · QUẢN LÝ CA SĨ
-- Đề thi thực hành · Học kỳ 1, năm học 2023-2024 · Thời gian: 60 phút
-- Lời giải tham khảo (tự soạn, không phải đáp án chính thức), đã chạy thử trên SQL Server 2025.
-- Cách dùng: mở file trong SSMS, bấm Execute (F5) chạy cả file một lần.
-- Nếu máy đã có CSDL QLCASI thì xóa hoặc đổi tên CSDL cũ trước, vì câu 1 tạo CSDL mới cùng tên.
-- Các lệnh thử RBTV được bọc BEGIN TRAN … ROLLBACK nên không làm đổi dữ liệu mẫu;
-- lệnh ghi "phải bị chặn" sẽ hiện lỗi màu đỏ trong tab Messages, đó là kết quả đúng.
--
-- Ghi chú về đề:
--   • Đề không đặt tên CSDL – lời giải đặt là QLCASI.
--   • TenSK chỉ là varchar(20) nhưng câu 3d so với tên sân khấu ‘sân vận động Mỹ Đình Hà Nội’ dài 27 ký tự, nên lời giải nới TenSK lên varchar(50).
--   • Câu 3f ghi (MaTG, HoTen) cho ca sĩ – lời giải hiểu là (MaCS, HoTen).

-- ======================================================================
-- Câu 1 (2.5 điểm). Cài đặt lược đồ CSDL trên, khai báo khóa chính, khóa ngoại.
-- ======================================================================
-- Đề cho các cột chữ kiểu varchar. Với collation mặc định, varchar không lưu được ă, ơ, ư, đ… (thành dấu ?),
-- nên file mẫu tạo CSDL với collation UTF-8 (SQL Server 2019 trở lên) để varchar lưu đúng tiếng Việt.
-- Khi đi thi chỉ cần: CREATE DATABASE QLCASI;
CREATE DATABASE QLCASI COLLATE Vietnamese_100_CI_AS_SC_UTF8;
GO
USE QLCASI;
GO
CREATE TABLE CASI (
    MaCS     char(5) PRIMARY KEY,
    HoTen    varchar(30),
    NgaySinh smalldatetime,
    SoDT     varchar(15)
);
CREATE TABLE TACGIA (
    MaTG   char(5) PRIMARY KEY,
    HoTen  varchar(20),
    NgSinh smalldatetime,
    SoDT   int
);
CREATE TABLE BAIHAT (
    MaBH   char(5) PRIMARY KEY,
    TenBH  varchar(25),
    NgayST smalldatetime,
    MaTG   char(5),
    FOREIGN KEY (MaTG) REFERENCES TACGIA(MaTG)
);
CREATE TABLE LICHDIEN (
    NgayDien smalldatetime,
    MaCS     char(5),
    MaBH     char(5),
    DiaDiem  varchar(50),
    TenSK    varchar(50),   -- đề ghi varchar(20), nhưng câu 3d so với tên sân khấu dài 27 ký tự nên nới lên 50
    PRIMARY KEY (NgayDien, MaCS, MaBH),
    FOREIGN KEY (MaCS) REFERENCES CASI(MaCS),
    FOREIGN KEY (MaBH) REFERENCES BAIHAT(MaBH)
);
GO

-- ======================================================================
-- Dữ liệu mẫu (tự tạo để chạy thử, đề không yêu cầu)
-- ======================================================================
-- Dữ liệu mẫu “Quản lý ca sĩ” (HK1 2023-2024 – Đề 2). Tự tạo, cố ý có ca dễ sai:
--   CS01 hát Văn Cao ngày 22/12/2023 nhưng ở sân khấu khác; CS05 hát cả Văn Cao lẫn Hoàng Quý đêm đó;
--   CS01 hát 'Nối vòng tay lớn' 2 lần (đếm thiếu DISTINCT sẽ hòa nhiều nhất); CS05 chỉ hát 1/2 bài sau năm 1990.
-- Mỗi ca sĩ trong một ngày diễn có ít nhất 2 bài (ràng buộc 2a).
INSERT INTO TACGIA VALUES
('TG01', 'Trịnh Công Sơn', '19390228', 903000001),
('TG02', 'Văn Cao', '19231115', 903000002),
('TG03', 'Hoàng Quý', '19200101', 903000003),
('TG04', 'Phạm Duy', '19210505', 903000004);

INSERT INTO BAIHAT VALUES
('BH01', 'Nối vòng tay lớn', '19680101', 'TG01'),
('BH02', 'Diễm xưa', '19600101', 'TG01'),
('BH03', 'Cát bụi', '19650101', 'TG01'),
('BH04', 'Đóa hoa vô thường', '19910101', 'TG01'),
('BH05', 'Ru ta ngậm ngùi', '19720101', 'TG01'),
('BH06', 'Hãy yêu nhau đi', '19950101', 'TG01'),
('BH07', 'Tiến về Hà Nội', '19490101', 'TG02'),
('BH08', 'Mùa xuân đầu tiên', '19760101', 'TG02'),
('BH09', 'Cô láng giềng', '19400101', 'TG03'),
('BH10', 'Tình ca', '19530101', 'TG04'),
('BH11', 'Biển nhớ', '19620101', 'TG01');

INSERT INTO CASI VALUES
('CS01', 'Tạ Minh Tâm', '19700310', '0933000001'),
('CS02', 'Hồng Nhung', '19700315', '0933000002'),
('CS03', 'Khánh Ly', '19450306', '0933000003'),
('CS04', 'Quang Dũng', '19720601', '0933000004'),
('CS05', 'Mỹ Tâm', '19810116', '0933000005');

INSERT INTO LICHDIEN VALUES
('20210926', 'CS01', 'BH01', 'Nhà hát Hòa Bình, Tp.HCM', 'Sân khấu Hòa Bình'),
('20210926', 'CS01', 'BH03', 'Nhà hát Hòa Bình, Tp.HCM', 'Sân khấu Hòa Bình'),
('20210926', 'CS02', 'BH02', 'Nhà hát Hòa Bình, Tp.HCM', 'Sân khấu Hòa Bình'),
('20210926', 'CS02', 'BH05', 'Nhà hát Hòa Bình, Tp.HCM', 'Sân khấu Hòa Bình'),
('20210926', 'CS02', 'BH07', 'Nhà hát Hòa Bình, Tp.HCM', 'Sân khấu Hòa Bình'),
('20210926', 'CS03', 'BH01', 'Nhà hát Hòa Bình, Tp.HCM', 'Sân khấu Hòa Bình'),
('20210926', 'CS03', 'BH04', 'Nhà hát Hòa Bình, Tp.HCM', 'Sân khấu Hòa Bình'),
('20210926', 'CS03', 'BH06', 'Nhà hát Hòa Bình, Tp.HCM', 'Sân khấu Hòa Bình'),
('20220115', 'CS04', 'BH09', 'Hà Nội', 'Nhà hát Lớn'),
('20220115', 'CS04', 'BH03', 'Hà Nội', 'Nhà hát Lớn'),
('20221010', 'CS05', 'BH04', 'Đà Nẵng', 'Cung Tiên Sơn'),
('20221010', 'CS05', 'BH02', 'Đà Nẵng', 'Cung Tiên Sơn'),
('20231222', 'CS04', 'BH07', 'Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
('20231222', 'CS04', 'BH08', 'Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
('20231222', 'CS05', 'BH08', 'Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
('20231222', 'CS05', 'BH09', 'Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
('20231222', 'CS02', 'BH09', 'Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
('20231222', 'CS02', 'BH11', 'Hà Nội', 'sân vận động Mỹ Đình Hà Nội'),
('20231222', 'CS01', 'BH07', 'Hà Nội', 'Nhà hát Lớn'),
('20231222', 'CS01', 'BH01', 'Hà Nội', 'Nhà hát Lớn');
GO
GO

-- ======================================================================
-- Câu 2a (0.5 điểm). Trong cùng một ngày diễn, mỗi ca sĩ phải hát ít nhất 2 bài trở lên.
-- ======================================================================
CREATE TRIGGER trg_LICHDIEN_It2Bai
ON LICHDIEN
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM (SELECT NgayDien, MaCS FROM inserted
                     UNION
                     SELECT NgayDien, MaCS FROM deleted) x
               WHERE (SELECT COUNT(*)
                      FROM LICHDIEN l
                      WHERE l.NgayDien = x.NgayDien
                        AND l.MaCS = x.MaCS) = 1)
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Trong một ngày diễn, mỗi ca sĩ phải hát ít nhất 2 bài!', 16, 1);
        RETURN;
    END
END;
GO
-- Bảng tầm ảnh hưởng (Thêm | Xóa | Sửa):
--   LICHDIEN     + | + | + (NgayDien, MaCS)
-- Thử 1: phải chạy được – Thêm được (2 bài trong một lệnh).
BEGIN TRAN;
INSERT INTO LICHDIEN VALUES
('20240101', 'CS01', 'BH01', 'Hà Nội', 'Nhà hát Lớn'),
('20240101', 'CS01', 'BH02', 'Hà Nội', 'Nhà hát Lớn');
SELECT COUNT(*) AS SoBai FROM LICHDIEN WHERE NgayDien = '20240101' AND MaCS = 'CS01';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
INSERT INTO LICHDIEN VALUES ('20240202', 'CS02', 'BH01', 'Hà Nội', 'Nhà hát Lớn');
ROLLBACK;
GO
-- Thử 3: phải bị chặn (báo lỗi)
BEGIN TRAN;
DELETE FROM LICHDIEN   -- CS01 ngày 26/09/2021 chỉ còn 1 bài
WHERE NgayDien = '20210926' AND MaCS = 'CS01' AND MaBH = 'BH01';
ROLLBACK;
GO

-- ======================================================================
-- Câu 2b (1 điểm). Ngày diễn của một ca sĩ phải lớn hơn ngày sinh của ca sĩ đó.
-- ======================================================================
CREATE TRIGGER trg_LICHDIEN_NgayDien
ON LICHDIEN
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN CASI cs ON cs.MaCS = i.MaCS
               WHERE i.NgayDien <= cs.NgaySinh)
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Ngày diễn phải lớn hơn ngày sinh của ca sĩ!', 16, 1);
        RETURN;
    END
END;
GO
CREATE TRIGGER trg_CASI_NgaySinh
ON CASI
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN LICHDIEN l ON l.MaCS = i.MaCS
               WHERE l.NgayDien <= i.NgaySinh)
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: Ca sĩ đã có lịch diễn trước ngày sinh mới!', 16, 1);
        RETURN;
    END
END;
GO
-- Bảng tầm ảnh hưởng (Thêm | Xóa | Sửa):
--   CASI         − | − | + (NgaySinh)
--   LICHDIEN     + | − | + (NgayDien, MaCS)
-- Thử 1: phải chạy được – Thêm được.
BEGIN TRAN;
INSERT INTO LICHDIEN VALUES
('20240301', 'CS05', 'BH01', 'Đà Nẵng', 'Cung Tiên Sơn'),
('20240301', 'CS05', 'BH03', 'Đà Nẵng', 'Cung Tiên Sơn');
SELECT COUNT(*) AS SoBai FROM LICHDIEN WHERE NgayDien = '20240301' AND MaCS = 'CS05';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
INSERT INTO LICHDIEN VALUES   -- Mỹ Tâm sinh 16/01/1981
('19800101', 'CS05', 'BH01', 'Đà Nẵng', 'Cung Tiên Sơn'),
('19800101', 'CS05', 'BH03', 'Đà Nẵng', 'Cung Tiên Sơn');
ROLLBACK;
GO
-- Thử 3: phải bị chặn (báo lỗi)
BEGIN TRAN;
UPDATE CASI SET NgaySinh = '20220101' WHERE MaCS = 'CS01';
ROLLBACK;
GO

-- ======================================================================
-- Câu 3a (1 điểm). Liệt kê các bài hát (MaBH, TenBH) do nhạc sĩ ‘Trịnh Công Sơn’ sáng tác được biểu diễn trong đêm nhạc ngày ‘26/09/2021’. Kết quả xuất ra theo tên bài hát có thứ tự tăng dần.
-- ======================================================================
SELECT DISTINCT bh.MaBH, bh.TenBH
FROM BAIHAT bh
JOIN TACGIA tg ON tg.MaTG = bh.MaTG
JOIN LICHDIEN ld ON ld.MaBH = bh.MaBH
WHERE tg.HoTen = 'Trịnh Công Sơn'
  AND ld.NgayDien = '20210926'   -- yyyymmdd
ORDER BY bh.TenBH ASC;
GO

-- ======================================================================
-- Câu 3b (1 điểm). Tìm tác giả (MaTG,HoTen) đã sáng tác bài hát ‘Nối vòng tay lớn’ được ca sĩ ‘Tạ Minh Tâm’ trình bày trong đêm nhạc ngày ‘26/09/2021’.
-- ======================================================================
SELECT DISTINCT tg.MaTG, tg.HoTen
FROM TACGIA tg
JOIN BAIHAT bh ON bh.MaTG = tg.MaTG
JOIN LICHDIEN ld ON ld.MaBH = bh.MaBH
JOIN CASI cs ON cs.MaCS = ld.MaCS
WHERE bh.TenBH = 'Nối vòng tay lớn'
  AND cs.HoTen = 'Tạ Minh Tâm'
  AND ld.NgayDien = '20210926';
GO

-- ======================================================================
-- Câu 3c (1 điểm). Thống kê số lượng bài hát trình bày của từng ca sĩ trong đêm nhạc ngày ‘26/09/2021’. Thông tin thống kê gồm: mã ca sĩ, tên ca sĩ và số lượng bài hát trình bày.
-- ======================================================================
SELECT cs.MaCS, cs.HoTen, COUNT(ld.MaBH) AS SoLuongBH
FROM CASI cs
JOIN LICHDIEN ld ON ld.MaCS = cs.MaCS
WHERE ld.NgayDien = '20210926'
GROUP BY cs.MaCS, cs.HoTen;
GO

-- ======================================================================
-- Câu 3d (1 điểm). Liệt kê ca sĩ (HoTen) trong đêm nhạc ngày ‘22/12/2023’ tại ‘sân vận động Mỹ Đình Hà Nội’ (TenSK) đã trình diễn bài hát của nhạc sĩ ‘Văn Cao’ nhưng không trình diễn bài hát của nhạc sĩ ‘Hoàng Quý’.
-- ======================================================================
SELECT DISTINCT cs.HoTen
FROM CASI cs
JOIN LICHDIEN ld ON ld.MaCS = cs.MaCS
JOIN BAIHAT bh ON bh.MaBH = ld.MaBH
JOIN TACGIA tg ON tg.MaTG = bh.MaTG
WHERE ld.NgayDien = '20231222'
  AND ld.TenSK = 'sân vận động Mỹ Đình Hà Nội'
  AND tg.HoTen = 'Văn Cao'
  AND cs.MaCS NOT IN (SELECT ld2.MaCS
                      FROM LICHDIEN ld2
                      JOIN BAIHAT bh2 ON bh2.MaBH = ld2.MaBH
                      JOIN TACGIA tg2 ON tg2.MaTG = bh2.MaTG
                      WHERE ld2.NgayDien = '20231222'
                        AND ld2.TenSK = 'sân vận động Mỹ Đình Hà Nội'
                        AND tg2.HoTen = 'Hoàng Quý');
GO
-- Cách 2 (cùng kết quả):
SELECT cs.HoTen
FROM CASI cs
JOIN LICHDIEN ld ON ld.MaCS = cs.MaCS
JOIN BAIHAT bh ON bh.MaBH = ld.MaBH
JOIN TACGIA tg ON tg.MaTG = bh.MaTG
WHERE ld.NgayDien = '20231222' AND ld.TenSK = 'sân vận động Mỹ Đình Hà Nội'
  AND tg.HoTen = 'Văn Cao'
EXCEPT
SELECT cs.HoTen
FROM CASI cs
JOIN LICHDIEN ld ON ld.MaCS = cs.MaCS
JOIN BAIHAT bh ON bh.MaBH = ld.MaBH
JOIN TACGIA tg ON tg.MaTG = bh.MaTG
WHERE ld.NgayDien = '20231222' AND ld.TenSK = 'sân vận động Mỹ Đình Hà Nội'
  AND tg.HoTen = 'Hoàng Quý';
GO

-- ======================================================================
-- Câu 3e (1 điểm). Tìm ca sĩ (HoTen) đã hát tất cả các bài hát do nhạc sĩ ‘Trịnh Công Sơn’ sáng tác sau năm 1990.
-- ======================================================================
SELECT cs.HoTen
FROM CASI cs
WHERE NOT EXISTS (SELECT *
                  FROM BAIHAT bh
                  JOIN TACGIA tg ON tg.MaTG = bh.MaTG
                  WHERE tg.HoTen = 'Trịnh Công Sơn'
                    AND YEAR(bh.NgayST) > 1990
                    AND NOT EXISTS (SELECT *
                                    FROM LICHDIEN ld
                                    WHERE ld.MaCS = cs.MaCS
                                      AND ld.MaBH = bh.MaBH));
GO
-- Cách 2 (cùng kết quả):
SELECT cs.HoTen
FROM CASI cs
JOIN LICHDIEN ld ON ld.MaCS = cs.MaCS
JOIN BAIHAT bh ON bh.MaBH = ld.MaBH
JOIN TACGIA tg ON tg.MaTG = bh.MaTG
WHERE tg.HoTen = 'Trịnh Công Sơn' AND YEAR(bh.NgayST) > 1990
GROUP BY cs.MaCS, cs.HoTen
HAVING COUNT(DISTINCT ld.MaBH) = (SELECT COUNT(*) FROM BAIHAT b JOIN TACGIA t ON t.MaTG = b.MaTG
                                  WHERE t.HoTen = 'Trịnh Công Sơn' AND YEAR(b.NgayST) > 1990);
GO

-- ======================================================================
-- Câu 3f (1 điểm). Tìm ca sĩ (MaTG,HoTen) đã hát nhiều bài hát nhất của nhạc sĩ ‘Trịnh Công Sơn’.
-- ======================================================================
SELECT cs.MaCS, cs.HoTen
FROM CASI cs
JOIN LICHDIEN ld ON ld.MaCS = cs.MaCS
JOIN BAIHAT bh ON bh.MaBH = ld.MaBH
JOIN TACGIA tg ON tg.MaTG = bh.MaTG
WHERE tg.HoTen = 'Trịnh Công Sơn'
GROUP BY cs.MaCS, cs.HoTen
HAVING COUNT(DISTINCT ld.MaBH) >= ALL (SELECT COUNT(DISTINCT ld2.MaBH)
                                       FROM LICHDIEN ld2
                                       JOIN BAIHAT bh2 ON bh2.MaBH = ld2.MaBH
                                       JOIN TACGIA tg2 ON tg2.MaTG = bh2.MaTG
                                       WHERE tg2.HoTen = 'Trịnh Công Sơn'
                                       GROUP BY ld2.MaCS);
GO
-- Cách 2 (cùng kết quả):
SELECT TOP 1 WITH TIES cs.MaCS, cs.HoTen
FROM CASI cs
JOIN LICHDIEN ld ON ld.MaCS = cs.MaCS
JOIN BAIHAT bh ON bh.MaBH = ld.MaBH
JOIN TACGIA tg ON tg.MaTG = bh.MaTG
WHERE tg.HoTen = 'Trịnh Công Sơn'
GROUP BY cs.MaCS, cs.HoTen
ORDER BY COUNT(DISTINCT ld.MaBH) DESC;
GO
