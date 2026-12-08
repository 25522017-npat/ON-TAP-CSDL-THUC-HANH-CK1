-- 2024-2025 · Đề 202 · Quản lý cho thuê phòng trọ
-- Đề thi thực hành · Học kỳ 1 – Năm học 2024-2025 · Thời gian làm bài: 75 phút
-- Lời giải tham khảo (tự soạn, không phải đáp án chính thức), đã chạy thử trên SQL Server 2025.
-- Cách dùng: mở file trong SSMS, bấm Execute (F5) chạy cả file một lần.
-- Nếu máy đã có CSDL QLPT thì xóa hoặc đổi tên CSDL cũ trước, vì câu 1 tạo CSDL mới cùng tên.
-- Các lệnh thử RBTV được bọc BEGIN TRAN … ROLLBACK nên không làm đổi dữ liệu mẫu;
-- lệnh ghi "phải bị chặn" sẽ hiện lỗi màu đỏ trong tab Messages, đó là kết quả đúng.

-- ======================================================================
-- Câu 1 (3 điểm). Tạo cơ sở dữ liệu tên “QLPT” bao gồm các quan hệ như bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.
-- ======================================================================
CREATE DATABASE QLPT;
GO
USE QLPT;
GO
CREATE TABLE PHONGTRO (
    MaPT        char(5) PRIMARY KEY,
    TenPT       nvarchar(50),
    DienTich    float,
    LoaiPT      nvarchar(15),
    GiaPT       money,
    TinhTrangPT nvarchar(20)
);
CREATE TABLE CUDAN (
    MaCD        char(5) PRIMARY KEY,
    HoTen       nvarchar(50),
    CCCD        nvarchar(12),
    DiaChi      nvarchar(100),
    SoDT        varchar(15),
    NgayThue    smalldatetime,
    TrangThaiCD nvarchar(15)
);
CREATE TABLE HOPDONG (
    MaHD        char(5) PRIMARY KEY,
    MaCD        char(5),
    MaPT        char(5),
    NgayKy      smalldatetime,
    NgayHetHan  smalldatetime,
    TrangThaiHD nvarchar(20),
    FOREIGN KEY (MaCD) REFERENCES CUDAN(MaCD),
    FOREIGN KEY (MaPT) REFERENCES PHONGTRO(MaPT)
);
CREATE TABLE DICHVU (
    MaDV   char(5) PRIMARY KEY,
    TenDV  nvarchar(50),
    DonGia money
);
CREATE TABLE PHIEUTINHTIEN (
    MaPTT        char(5) PRIMARY KEY,
    MaHD         char(5),
    SoTienDichVu money,
    SoTienThuePT money,
    TongTienTT   money,
    NgayTinhTien smalldatetime,
    TinhTrangTT  nvarchar(20),
    PhuongThucTT nvarchar(20),
    FOREIGN KEY (MaHD) REFERENCES HOPDONG(MaHD)
);
CREATE TABLE CHITIETTTDV (
    MaPTT     char(5),
    MADV      char(5),   -- đề viết hoa MADV; SQL Server không phân biệt hoa thường tên cột
    ChiSoDV   float,
    ThanhTien money,
    PRIMARY KEY (MaPTT, MADV),
    FOREIGN KEY (MaPTT) REFERENCES PHIEUTINHTIEN(MaPTT),
    FOREIGN KEY (MADV) REFERENCES DICHVU(MaDV)
);
GO

-- ======================================================================
-- Dữ liệu mẫu (tự tạo để chạy thử, đề không yêu cầu)
-- ======================================================================
-- Dữ liệu mẫu QLPT (đề 101, 102, 201, 202 – HK1 2024-2025). Tự tạo, cố ý có ca dễ sai:
--   P02 giá đúng 5,000,000 (3.1 "trên"); PT05 tháng 12/2023 (quên lọc năm); PT03 tháng 12 chưa thanh toán;
--   P10 Có gác xép nhưng chỉ 18 m2; C03 ký đủ 2 Kiot 40 m2 nhưng đã rời đi; HD014 hết hạn 2024 nhưng 'Đã hủy';
--   C04, C07 cùng ít hợp đồng nhất (C07 chưa có phiếu nào); HD011, HD014 cùng ít chỉ số điện nhất.
-- Ngày viết dạng 'yyyymmdd' để không phụ thuộc SET DATEFORMAT.
INSERT INTO PHONGTRO (MaPT, TenPT, DienTich, GiaPT, TinhTrangPT) VALUES
('P01', N'Phòng 101', 20, 3000000, N'Đã cho thuê'),
('P02', N'Phòng 102', 25, 5000000, N'Đã cho thuê'),
('P03', N'Phòng 201', 30, 6000000, N'Đã cho thuê'),
('P04', N'Kiot A', 40, 8000000, N'Đã cho thuê'),
('P05', N'Kiot B', 40, 7500000, N'Trống'),
('P06', N'Kiot C', 35, 7000000, N'Đã cho thuê'),
('P07', N'Phòng 301', 15, 2500000, N'Đã cho thuê'),
('P08', N'Phòng 302', 22, 4500000, N'Đã cho thuê'),
('P09', N'Phòng 303', 18, 3800000, N'Trống'),
('P10', N'Phòng 202', 18, 4000000, N'Trống');
GO
-- Đề 201, 202 có thêm cột LoaiPT
IF COL_LENGTH('PHONGTRO', 'LoaiPT') IS NOT NULL
  EXEC(N'UPDATE PHONGTRO SET LoaiPT = CASE
    WHEN MaPT IN (''P04'', ''P05'', ''P06'') THEN N''Kiot''
    WHEN MaPT IN (''P02'', ''P03'', ''P08'', ''P10'') THEN N''Có gác xép''
    ELSE N''Không gác xép'' END');
GO
INSERT INTO CUDAN VALUES
('C01', N'Nguyễn Văn An', '079201000001', N'Thủ Đức, Tp.HCM', '0901000001', '20230301', N'Đang ở'),
('C02', N'Trần Thị Bình', '079201000002', N'Quận 9, Tp.HCM', '0901000002', '20230601', N'Đang ở'),
('C03', N'Lê Văn Cường', '079201000003', N'Biên Hòa, Đồng Nai', '0901000003', '20230110', N'Đã rời đi'),
('C04', N'Phạm Thị Dung', '079201000004', N'Dĩ An, Bình Dương', '0901000004', '20240315', N'Đang ở'),
('C05', N'Hoàng Văn Em', '079201000005', N'Tân Uyên, Bình Dương', '0901000005', '20210101', N'Đã rời đi'),
('C06', N'Võ Thị Phương', '079201000006', N'Quận 9, Tp.HCM', '0901000006', '20240401', N'Đang ở'),
('C07', N'Đặng Văn Giang', '079201000007', N'Thủ Đức, Tp.HCM', '0901000007', '20250110', N'Đang ở');

INSERT INTO HOPDONG VALUES
('HD001', 'C01', 'P04', '20240105', '20250105', N'Đang thuê'),
('HD002', 'C02', 'P02', '20230601', '20250601', N'Đang thuê'),
('HD003', 'C01', 'P05', '20230301', '20240301', N'Đã hết hạn'),
('HD004', 'C03', 'P03', '20240210', '20240810', N'Đã hết hạn'),
('HD005', 'C04', 'P01', '20240315', '20250315', N'Đang thuê'),
('HD006', 'C05', 'P06', '20220501', '20230501', N'Đã hết hạn'),
('HD007', 'C05', 'P04', '20210101', '20211231', N'Đã hết hạn'),
('HD008', 'C03', 'P05', '20240305', '20241231', N'Đã hết hạn'),
('HD009', 'C03', 'P04', '20230110', '20231231', N'Đã hết hạn'),
('HD010', 'C06', 'P08', '20240401', '20250401', N'Đang thuê'),
('HD011', 'C06', 'P06', '20240501', '20241130', N'Đã hết hạn'),
('HD012', 'C02', 'P07', '20240601', '20250601', N'Đang thuê'),
('HD013', 'C05', 'P09', '20240120', '20241220', N'Đã hết hạn'),
('HD014', 'C01', 'P10', '20240701', '20241001', N'Đã hủy'),
('HD015', 'C07', 'P03', '20250110', '20260110', N'Đang thuê');

INSERT INTO DICHVU VALUES
('DV01', N'Điện', 3500), ('DV02', N'Nước', 15000), ('DV03', N'Internet', 150000),
('DV04', N'Rác', 20000), ('DV05', N'Gửi xe', 100000), ('DV06', N'Vệ sinh', 200000);

-- SoTienDichVu, TongTienTT tính ở cuối file từ chi tiết
INSERT INTO PHIEUTINHTIEN (MaPTT, MaHD, SoTienDichVu, SoTienThuePT, TongTienTT, NgayTinhTien, TinhTrangTT, PhuongThucTT) VALUES
('PT01', 'HD002', 0, 5000000, 0, '20241105', N'Đã thanh toán', N'Chuyển khoản'),
('PT02', 'HD002', 0, 5000000, 0, '20241205', N'Đã thanh toán', N'Tiền mặt'),
('PT03', 'HD002', 0, 5000000, 0, '20241220', N'Chưa thanh toán', N'Chuyển khoản'),
('PT04', 'HD001', 0, 8000000, 0, '20241005', N'Đã thanh toán', N'Chuyển khoản'),
('PT05', 'HD002', 0, 5000000, 0, '20231205', N'Đã thanh toán', N'Chuyển khoản'),
('PT06', 'HD001', 0, 8000000, 0, '20241105', N'Đã thanh toán', N'Chuyển khoản'),
('PT07', 'HD010', 0, 4500000, 0, '20241215', N'Đã thanh toán', N'Chuyển khoản'),
('PT08', 'HD012', 0, 2500000, 0, '20241215', N'Chưa thanh toán', N'Chuyển khoản'),
('PT09', 'HD005', 0, 3000000, 0, '20241215', N'Đã thanh toán', N'Chuyển khoản'),
('PT10', 'HD012', 0, 2500000, 0, '20240905', N'Đã thanh toán', N'Tiền mặt'),
('PT11', 'HD013', 0, 3800000, 0, '20240605', N'Đã thanh toán', N'Chuyển khoản'),
('PT12', 'HD014', 0, 1500000, 0, '20240805', N'Đã thanh toán', N'Tiền mặt'),
('PT13', 'HD013', 0, 3800000, 0, '20240705', N'Đã thanh toán', N'Chuyển khoản'),
('PT14', 'HD011', 0, 7000000, 0, '20241005', N'Đã thanh toán', N'Tiền mặt'),
('PT15', 'HD011', 0, 7000000, 0, '20241105', N'Đã thanh toán', N'Tiền mặt'),
('PT16', 'HD004', 0, 6000000, 0, '20240510', N'Đã thanh toán', N'Tiền mặt'),
('PT17', 'HD003', 0, 7500000, 0, '20231201', N'Đã thanh toán', N'Chuyển khoản'),
('PT18', 'HD005', 0, 3000000, 0, '20241115', N'Đã thanh toán', N'Tiền mặt');

-- ThanhTien tính ở cuối file = ChiSoDV * DonGia
INSERT INTO CHITIETTTDV (MaPTT, MaDV, ChiSoDV, ThanhTien) VALUES
('PT01', 'DV01', 120, 0), ('PT01', 'DV02', 5, 0), ('PT01', 'DV03', 1, 0), ('PT01', 'DV05', 1, 0),
('PT02', 'DV01', 110, 0), ('PT02', 'DV02', 4, 0), ('PT02', 'DV04', 1, 0), ('PT02', 'DV05', 1, 0),
('PT03', 'DV03', 1, 0),
('PT04', 'DV01', 150, 0), ('PT04', 'DV02', 6, 0), ('PT04', 'DV03', 1, 0), ('PT04', 'DV04', 1, 0), ('PT04', 'DV05', 2, 0),
('PT05', 'DV01', 100, 0), ('PT05', 'DV02', 5, 0), ('PT05', 'DV03', 1, 0), ('PT05', 'DV04', 1, 0), ('PT05', 'DV05', 1, 0),
('PT06', 'DV01', 140, 0), ('PT06', 'DV02', 5, 0), ('PT06', 'DV04', 1, 0), ('PT06', 'DV05', 1, 0), ('PT06', 'DV06', 1, 0),
('PT07', 'DV01', 80, 0), ('PT07', 'DV02', 3, 0), ('PT07', 'DV04', 1, 0), ('PT07', 'DV05', 1, 0),
('PT08', 'DV01', 60, 0), ('PT08', 'DV02', 2, 0), ('PT08', 'DV03', 1, 0),
('PT09', 'DV01', 90, 0), ('PT09', 'DV02', 4, 0), ('PT09', 'DV05', 1, 0),
('PT10', 'DV02', 4, 0), ('PT10', 'DV03', 1, 0),
('PT11', 'DV02', 5, 0), ('PT11', 'DV04', 1, 0),
('PT12', 'DV01', 20, 0), ('PT12', 'DV02', 2, 0), ('PT12', 'DV04', 1, 0),
('PT13', 'DV01', 100, 0),
('PT14', 'DV01', 10, 0), ('PT14', 'DV03', 1, 0), ('PT14', 'DV05', 1, 0),
('PT15', 'DV01', 10, 0), ('PT15', 'DV05', 1, 0),
('PT16', 'DV01', 50, 0), ('PT16', 'DV02', 3, 0),
('PT17', 'DV01', 70, 0),
('PT18', 'DV01', 85, 0), ('PT18', 'DV02', 4, 0);

UPDATE c SET ThanhTien = c.ChiSoDV * d.DonGia
FROM CHITIETTTDV c JOIN DICHVU d ON d.MaDV = c.MaDV;
UPDATE PHIEUTINHTIEN SET SoTienDichVu = ISNULL((SELECT SUM(ThanhTien) FROM CHITIETTTDV c WHERE c.MaPTT = PHIEUTINHTIEN.MaPTT), 0);
UPDATE PHIEUTINHTIEN SET TongTienTT = SoTienDichVu + SoTienThuePT;
GO
GO

-- ======================================================================
-- Câu 2.1 (0.5 điểm). Ngày ký hợp đồng không được lớn hơn ngày hết hạn hợp đồng.
-- ======================================================================
ALTER TABLE HOPDONG ADD CONSTRAINT CK_HOPDONG_NgayKy
CHECK (NgayKy <= NgayHetHan);
GO
-- Thử 1: phải chạy được – Thêm được (ký và hết hạn cùng ngày).
BEGIN TRAN;
INSERT INTO HOPDONG VALUES ('HD099', 'C07', 'P09', '20250101', '20250101', N'Đang thuê');
SELECT MaHD, NgayKy, NgayHetHan FROM HOPDONG WHERE MaHD = 'HD099';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
INSERT INTO HOPDONG VALUES ('HD098', 'C07', 'P09', '20250101', '20241231', N'Đang thuê');
ROLLBACK;
GO

-- ======================================================================
-- Câu 2.2 (0.5 điểm). Tình trạng phòng trọ chỉ nhận một trong hai giá trị ‘Trống’ hoặc ‘Đã cho thuê’.
-- ======================================================================
ALTER TABLE PHONGTRO ADD CONSTRAINT CK_PHONGTRO_TinhTrangPT
CHECK (TinhTrangPT IN (N'Trống', N'Đã cho thuê'));
GO
-- Thử 1: phải chạy được – Sửa được.
BEGIN TRAN;
UPDATE PHONGTRO SET TinhTrangPT = N'Trống' WHERE MaPT = 'P08';
SELECT MaPT, TinhTrangPT FROM PHONGTRO WHERE MaPT = 'P08';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
UPDATE PHONGTRO SET TinhTrangPT = N'Đang sửa chữa' WHERE MaPT = 'P08';
ROLLBACK;
GO

-- ======================================================================
-- Câu 2.3 (1 điểm). Số tiền của các dịch vụ đã sử dụng (SoTienDichVu) trong phiếu tính tiền được tính bằng tổng thành tiền của các chi tiết sử dụng dịch vụ (ThanhTien) của phiếu tính tiền đó. Hãy viết trigger để tạo ràng buộc trên cho thao tác xóa một chi tiết sử dụng dịch vụ.
-- ======================================================================
CREATE TRIGGER trg_CTTTDV_Xoa_SoTienDichVu
ON CHITIETTTDV
AFTER DELETE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE PHIEUTINHTIEN
    SET SoTienDichVu = ISNULL((SELECT SUM(c.ThanhTien)
                               FROM CHITIETTTDV c
                               WHERE c.MaPTT = PHIEUTINHTIEN.MaPTT), 0)
    WHERE MaPTT IN (SELECT MaPTT FROM deleted);
    -- TongTienTT = tiền dịch vụ + tiền thuê phòng (theo mô tả lược đồ) nên cập nhật luôn
    UPDATE PHIEUTINHTIEN
    SET TongTienTT = SoTienDichVu + SoTienThuePT
    WHERE MaPTT IN (SELECT MaPTT FROM deleted);
END;
GO
-- Thử 1: chạy được, kết quả mong đợi: PT01|645000.0000|5645000.0000 – PT01: SoTienDichVu 745,000 → 645,000; TongTienTT → 5,645,000.
BEGIN TRAN;
DELETE FROM CHITIETTTDV WHERE MaPTT = 'PT01' AND MaDV = 'DV05';
SELECT MaPTT, SoTienDichVu, TongTienTT FROM PHIEUTINHTIEN WHERE MaPTT = 'PT01';
ROLLBACK;
GO
-- Thử 2: chạy được, kết quả mong đợi: PT03|0|5000000.0000 – Phiếu không còn chi tiết: SoTienDichVu = 0 (nhờ ISNULL), TongTienTT = 5,000,000.
BEGIN TRAN;
DELETE FROM CHITIETTTDV WHERE MaPTT = 'PT03';   -- xóa hết chi tiết của phiếu
SELECT MaPTT, CAST(SoTienDichVu AS int) AS SoTienDichVu, TongTienTT FROM PHIEUTINHTIEN WHERE MaPTT = 'PT03';
ROLLBACK;
GO

-- ======================================================================
-- Câu 3.1 (1 điểm). Liệt kê thông tin các phòng trọ (mã, tên phòng trọ) có tình trạng ‘Đã cho thuê’ cùng thông tin phiếu tính tiền (mã phiếu tính tiền, tổng tiền thanh toán) trong năm 2024 của phòng trọ đó.
-- ======================================================================
SELECT pt.MaPT, pt.TenPT, p.MaPTT, p.TongTienTT
FROM PHONGTRO pt
JOIN HOPDONG h ON h.MaPT = pt.MaPT
JOIN PHIEUTINHTIEN p ON p.MaHD = h.MaHD
WHERE pt.TinhTrangPT = N'Đã cho thuê'
  AND YEAR(p.NgayTinhTien) = 2024;
GO

-- ======================================================================
-- Câu 3.2 (1 điểm). Liệt kê các cư dân (mã, họ tên) đã ký hợp đồng thuê các phòng trọ có diện tích trên 20 m2 thuộc cả hai loại ‘Kiot’ và ‘Có gác xép’ trong năm 2024.
-- ======================================================================
SELECT c.MaCD, c.HoTen
FROM CUDAN c
JOIN HOPDONG h ON h.MaCD = c.MaCD
JOIN PHONGTRO pt ON pt.MaPT = h.MaPT
WHERE pt.DienTich > 20 AND pt.LoaiPT = N'Kiot' AND YEAR(h.NgayKy) = 2024
INTERSECT
SELECT c.MaCD, c.HoTen
FROM CUDAN c
JOIN HOPDONG h ON h.MaCD = c.MaCD
JOIN PHONGTRO pt ON pt.MaPT = h.MaPT
WHERE pt.DienTich > 20 AND pt.LoaiPT = N'Có gác xép' AND YEAR(h.NgayKy) = 2024;
GO
-- Cách 2 (cùng kết quả):
SELECT c.MaCD, c.HoTen
FROM CUDAN c
WHERE c.MaCD IN (SELECT h.MaCD FROM HOPDONG h JOIN PHONGTRO pt ON pt.MaPT = h.MaPT
                 WHERE pt.DienTich > 20 AND pt.LoaiPT = N'Kiot' AND YEAR(h.NgayKy) = 2024)
  AND c.MaCD IN (SELECT h.MaCD FROM HOPDONG h JOIN PHONGTRO pt ON pt.MaPT = h.MaPT
                 WHERE pt.DienTich > 20 AND pt.LoaiPT = N'Có gác xép' AND YEAR(h.NgayKy) = 2024);
GO

-- ======================================================================
-- Câu 3.3 (1 điểm). Tìm thông tin các phiếu tính tiền (mã phiếu tính tiền, mã hợp đồng) có tổng tiền thanh toán trên 2,000,000 VNĐ, thanh toán bằng phương thức ‘Tiền mặt’ và đã sử dụng tất cả các dịch vụ có đơn giá từ 50,000 trở xuống.
-- ======================================================================
SELECT p.MaPTT, p.MaHD
FROM PHIEUTINHTIEN p
WHERE p.TongTienTT > 2000000
  AND p.PhuongThucTT = N'Tiền mặt'
  AND NOT EXISTS (SELECT *
                  FROM DICHVU d
                  WHERE d.DonGia <= 50000
                    AND NOT EXISTS (SELECT *
                                    FROM CHITIETTTDV ct
                                    WHERE ct.MaPTT = p.MaPTT
                                      AND ct.MaDV = d.MaDV));
GO
-- Cách 2 (cùng kết quả):
SELECT p.MaPTT, p.MaHD
FROM PHIEUTINHTIEN p
JOIN CHITIETTTDV ct ON ct.MaPTT = p.MaPTT
JOIN DICHVU d ON d.MaDV = ct.MaDV
WHERE p.TongTienTT > 2000000 AND p.PhuongThucTT = N'Tiền mặt' AND d.DonGia <= 50000
GROUP BY p.MaPTT, p.MaHD
HAVING COUNT(DISTINCT ct.MaDV) = (SELECT COUNT(*) FROM DICHVU WHERE DonGia <= 50000);
GO

-- ======================================================================
-- Câu 3.4 (1 điểm). Với mỗi cư dân đang ở, hãy thống kê số lượng hợp đồng có trạng thái hợp đồng ‘Đã hết hạn’ và có ngày hết hạn trong năm 2024. Thông tin hiển thị: Mã cư dân, họ tên cư dân, số lượng hợp đồng.
-- ======================================================================
SELECT c.MaCD, c.HoTen, COUNT(h.MaHD) AS SoLuongHD
FROM CUDAN c
LEFT JOIN HOPDONG h ON h.MaCD = c.MaCD
                   AND h.TrangThaiHD = N'Đã hết hạn'
                   AND YEAR(h.NgayHetHan) = 2024
WHERE c.TrangThaiCD = N'Đang ở'
GROUP BY c.MaCD, c.HoTen;
GO
-- Cách 2 (cùng kết quả):
SELECT c.MaCD, c.HoTen,
       (SELECT COUNT(*) FROM HOPDONG h
        WHERE h.MaCD = c.MaCD AND h.TrangThaiHD = N'Đã hết hạn'
          AND YEAR(h.NgayHetHan) = 2024) AS SoLuongHD
FROM CUDAN c
WHERE c.TrangThaiCD = N'Đang ở';
GO

-- ======================================================================
-- Câu 3.5 (1 điểm). Trong các hợp đồng có tổng chỉ số đã sử dụng của dịch vụ có tên là ‘Điện’ ít nhất, tìm mã hợp đồng có số lượng phiếu tính tiền đã thanh toán từ 2 trở lên.
-- ======================================================================
SELECT h.MaHD
FROM HOPDONG h
JOIN PHIEUTINHTIEN p ON p.MaHD = h.MaHD
WHERE p.TinhTrangTT = N'Đã thanh toán'
  AND h.MaHD IN (SELECT p1.MaHD
                 FROM PHIEUTINHTIEN p1
                 JOIN CHITIETTTDV ct ON ct.MaPTT = p1.MaPTT
                 JOIN DICHVU d ON d.MaDV = ct.MaDV
                 WHERE d.TenDV = N'Điện'
                 GROUP BY p1.MaHD
                 HAVING SUM(ct.ChiSoDV) <= ALL (SELECT SUM(ct2.ChiSoDV)
                                                FROM PHIEUTINHTIEN p2
                                                JOIN CHITIETTTDV ct2 ON ct2.MaPTT = p2.MaPTT
                                                JOIN DICHVU d2 ON d2.MaDV = ct2.MaDV
                                                WHERE d2.TenDV = N'Điện'
                                                GROUP BY p2.MaHD))
GROUP BY h.MaHD
HAVING COUNT(*) >= 2;
GO
