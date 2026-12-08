-- 2024-2025 · Đề 301 · Quản lý khám bệnh
-- Đề thi thực hành · Học kỳ 1 – Năm học 2024-2025 · Thời gian làm bài: 75 phút
-- Lời giải tham khảo (tự soạn, không phải đáp án chính thức), đã chạy thử trên SQL Server 2025.
-- Cách dùng: mở file trong SSMS, bấm Execute (F5) chạy cả file một lần.
-- Nếu máy đã có CSDL QLKB thì xóa hoặc đổi tên CSDL cũ trước, vì câu 1 tạo CSDL mới cùng tên.
-- Các lệnh thử RBTV được bọc BEGIN TRAN … ROLLBACK nên không làm đổi dữ liệu mẫu;
-- lệnh ghi "phải bị chặn" sẽ hiện lỗi màu đỏ trong tab Messages, đó là kết quả đúng.
--
-- Ghi chú về đề:
--   • Đề in kiểu của CCCD là “nvachar(12)” – lời giải hiểu là nvarchar(12).

-- ======================================================================
-- Câu 1 (3 điểm). Tạo cơ sở dữ liệu tên “QLKB” bao gồm các quan hệ như bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.
-- ======================================================================
CREATE DATABASE QLKB;
GO
USE QLKB;
GO
CREATE TABLE BENHNHAN (
    MaBN       char(5) PRIMARY KEY,
    HoTenBN    nvarchar(50),
    NgaySinh   smalldatetime,
    CCCD       nvarchar(12),   -- đề in “nvachar(12)”, hiểu là nvarchar(12)
    SoBHYT     nvarchar(15),
    BHYTChiTra float,
    DiaChi     nvarchar(100)
);
CREATE TABLE BACSI (
    MaBS       char(5) PRIMARY KEY,
    HoTenBS    nvarchar(50),
    NgayBDLV   smalldatetime,
    ChuyenKhoa nvarchar(50)
);
CREATE TABLE KHAMBENH (
    MaKB       char(5) PRIMARY KEY,
    MaBN       char(5),
    MaBS       char(5),
    NgayKham   smalldatetime,
    TrieuChung nvarchar(255),
    KetLuan    nvarchar(255),
    TaiKham    int,
    FOREIGN KEY (MaBN) REFERENCES BENHNHAN(MaBN),
    FOREIGN KEY (MaBS) REFERENCES BACSI(MaBS)
);
CREATE TABLE THUOC (
    MaThuoc   char(5) PRIMARY KEY,
    TenThuoc  nvarchar(50),
    LoaiThuoc nvarchar(50),
    DVT       nvarchar(20),
    DonGia    money
);
CREATE TABLE DONTHUOC (
    MaDT         char(5) PRIMARY KEY,
    MaKB         char(5),
    TriGiaDT     money,
    BHYTChiTra   float,
    NgayCapThuoc smalldatetime,
    TongTienTT   money,
    TinhTrangDT  nvarchar(30),
    FOREIGN KEY (MaKB) REFERENCES KHAMBENH(MaKB)
);
CREATE TABLE CHITIETDT (
    MaDT      char(5),
    MaThuoc   char(5),
    SoLuong   int,
    ThanhTien money,
    PRIMARY KEY (MaDT, MaThuoc),
    FOREIGN KEY (MaDT) REFERENCES DONTHUOC(MaDT),
    FOREIGN KEY (MaThuoc) REFERENCES THUOC(MaThuoc)
);
GO

-- ======================================================================
-- Dữ liệu mẫu (tự tạo để chạy thử, đề không yêu cầu)
-- ======================================================================
-- Dữ liệu mẫu QLKB (đề 301, 302 – HK1 2024-2025). Tự tạo, cố ý có ca dễ sai:
--   BN03 tỉ lệ BHYT đúng 0.1 (biên "từ 0.1"); BN05 khám tai mũi họng năm 2023 (quên lọc năm);
--   BN04 ít lần khám nhất và chưa có đơn nào đã thanh toán (tổng = 0, cần LEFT JOIN/ISNULL);
--   DT04 có đủ thuốc dị ứng nhưng chưa thanh toán; DT06 cấp 01/12/2024 nhưng chưa thanh toán;
--   BS06 chưa khám ai (đếm 0); BN01 và BN06 cùng nhiều lần khám nhất.
INSERT INTO BENHNHAN VALUES
('BN01', N'Nguyễn Văn Bảo', '19500505', N'079050000001', N'HT2790100000001', 0.7, N'Tp.HCM'),
('BN02', N'Trần Thị Cúc', '19900202', N'079090000002', NULL, 0, N'Tp.HCM'),
('BN03', N'Lê Văn Dũng', '19850303', N'074085000003', N'DN4740100000003', 0.1, N'Bình Dương'),
('BN04', N'Phạm Thị Hoa', '20000404', N'075300000004', NULL, 0, N'Đồng Nai'),
('BN05', N'Hoàng Minh Khôi', '19950505', N'079095000005', N'GD4790100000005', 0.05, N'Tp.HCM'),
('BN06', N'Võ Thị Lý', '19700606', N'080170000006', N'HT2800100000006', 0.4, N'Long An'),
('BN07', N'Đặng Thị Mai', '19880707', N'079188000007', NULL, 0, N'Tp.HCM');

INSERT INTO BACSI VALUES
('BS01', N'Nguyễn Minh Khang', '20100101', N'Tai mũi họng'),
('BS02', N'Trần Thu Hà', '20120301', N'Nội khoa'),
('BS03', N'Lê Quốc Huy', '20150601', N'Tai mũi họng'),
('BS04', N'Phạm Ngọc Lan', '20180901', N'Da liễu'),
('BS05', N'Đỗ Văn Tín', '20200201', N'Nội khoa'),
('BS06', N'Bùi Thị Yến', '20230801', N'Nhi khoa');

INSERT INTO KHAMBENH VALUES
('KB01', 'BN01', 'BS01', '20240310', N'Đau họng', N'Viêm họng', 7),
('KB02', 'BN01', 'BS02', '20240512', N'Đau bụng', N'Viêm dạ dày', 14),
('KB03', 'BN01', 'BS01', '20231120', N'Ngứa mũi', N'Viêm mũi dị ứng', 0),
('KB04', 'BN02', 'BS01', '20240701', N'Hắt hơi', N'Viêm mũi dị ứng', 7),
('KB05', 'BN02', 'BS03', '20240915', N'Nổi mẩn', N'Dị ứng thời tiết', 0),
('KB06', 'BN03', 'BS02', '20240202', N'Sốt', N'Cảm cúm', 3),
('KB07', 'BN03', 'BS03', '20241201', N'Ù tai', N'Viêm tai giữa', 10),
('KB08', 'BN04', 'BS04', '20241201', N'Nổi mụn', N'Mụn trứng cá', 30),
('KB09', 'BN05', 'BS05', '20240606', N'Ho', N'Viêm phế quản', 7),
('KB10', 'BN05', 'BS01', '20230808', N'Nghẹt mũi', N'Viêm xoang', 14),
('KB11', 'BN06', 'BS02', '20241010', N'Đau đầu', N'Tăng huyết áp', 30),
('KB12', 'BN06', 'BS01', '20241111', N'Đau tai', N'Viêm tai ngoài', 7),
('KB13', 'BN01', 'BS04', '20241201', N'Ngứa da', N'Viêm da', 14),
('KB14', 'BN07', 'BS03', '20240404', N'Đau họng', N'Viêm amidan', 7),
('KB15', 'BN06', 'BS05', '20241220', N'Ho khan', N'Viêm họng', 5),
('KB16', 'BN06', 'BS02', '20230115', N'Chóng mặt', N'Thiếu máu não', 30);

INSERT INTO THUOC VALUES
('T01', N'Loratadin 10mg', N'Thuốc dị ứng', N'viên', 2000),
('T02', N'Cetirizin 10mg', N'Thuốc dị ứng', N'vỉ', 15000),
('T03', N'Paracetamol 500mg', N'Thuốc giảm đau', N'viên', 1000),
('T04', N'Ibuprofen 400mg', N'Thuốc giảm đau', N'hộp', 45000),
('T05', N'Amoxicillin 500mg', N'Kháng sinh', N'vỉ', 30000),
('T06', N'Siro ho Prospan', N'Thuốc ho', N'lọ', 85000),
('T07', N'Fexofenadin 60mg', N'Thuốc dị ứng', N'hộp', 60000);

-- TriGiaDT, BHYTChiTra, TongTienTT tính ở cuối file từ chi tiết và tỉ lệ BHYT của bệnh nhân
INSERT INTO DONTHUOC (MaDT, MaKB, TriGiaDT, BHYTChiTra, NgayCapThuoc, TongTienTT, TinhTrangDT) VALUES
('DT01', 'KB01', 0, 0, '20240310', 0, N'Đã thanh toán'),
('DT02', 'KB04', 0, 0, '20240701', 0, N'Đã thanh toán'),
('DT03', 'KB03', 0, 0, '20231120', 0, N'Đã thanh toán'),
('DT04', 'KB05', 0, 0, '20240915', 0, N'Chưa thanh toán'),
('DT05', 'KB07', 0, 0, '20241201', 0, N'Đã thanh toán'),
('DT06', 'KB08', 0, 0, '20241201', 0, N'Chưa thanh toán'),
('DT07', 'KB13', 0, 0, '20241201', 0, N'Đã thanh toán'),
('DT08', 'KB06', 0, 0, '20240202', 0, N'Đã thanh toán'),
('DT09', 'KB09', 0, 0, '20240606', 0, N'Đã thanh toán'),
('DT10', 'KB11', 0, 0, '20241010', 0, N'Đã thanh toán'),
('DT11', 'KB12', 0, 0, '20241111', 0, N'Đã thanh toán'),
('DT12', 'KB14', 0, 0, '20240404', 0, N'Đã thanh toán'),
('DT13', 'KB02', 0, 0, '20240512', 0, N'Đã thanh toán'),
('DT14', 'KB15', 0, 0, '20241220', 0, N'Đã thanh toán'),
('DT15', 'KB14', 0, 0, '20240404', 0, N'Đã thanh toán');

INSERT INTO CHITIETDT (MaDT, MaThuoc, SoLuong, ThanhTien) VALUES
('DT01', 'T01', 10, 0), ('DT01', 'T02', 1, 0), ('DT01', 'T07', 1, 0), ('DT01', 'T03', 10, 0),
('DT02', 'T01', 10, 0), ('DT02', 'T02', 1, 0),
('DT03', 'T01', 5, 0), ('DT03', 'T02', 1, 0), ('DT03', 'T07', 1, 0),
('DT04', 'T01', 10, 0), ('DT04', 'T02', 2, 0), ('DT04', 'T07', 1, 0),
('DT05', 'T03', 20, 0), ('DT05', 'T05', 1, 0),
('DT06', 'T04', 1, 0),
('DT07', 'T03', 10, 0), ('DT07', 'T04', 1, 0),
('DT08', 'T05', 3, 0), ('DT08', 'T06', 1, 0),
('DT09', 'T06', 1, 0), ('DT09', 'T05', 1, 0),
('DT10', 'T06', 2, 0), ('DT10', 'T04', 2, 0),
('DT11', 'T06', 1, 0), ('DT11', 'T05', 2, 0),
('DT12', 'T06', 1, 0), ('DT12', 'T03', 30, 0), ('DT12', 'T05', 1, 0),
('DT13', 'T05', 2, 0), ('DT13', 'T03', 10, 0),
('DT14', 'T05', 1, 0),
('DT15', 'T06', 2, 0);

UPDATE c SET ThanhTien = c.SoLuong * t.DonGia
FROM CHITIETDT c JOIN THUOC t ON t.MaThuoc = c.MaThuoc;
UPDATE d SET TriGiaDT = ISNULL((SELECT SUM(ThanhTien) FROM CHITIETDT c WHERE c.MaDT = d.MaDT), 0),
             BHYTChiTra = b.BHYTChiTra
FROM DONTHUOC d JOIN KHAMBENH k ON k.MaKB = d.MaKB JOIN BENHNHAN b ON b.MaBN = k.MaBN;
UPDATE DONTHUOC SET TongTienTT = TriGiaDT * (1 - BHYTChiTra);
GO
GO

-- ======================================================================
-- Câu 2.1 (0.5 điểm). Tỷ lệ chi phí do bảo hiểm y tế chi trả của mỗi bệnh nhân có giá trị từ 0 đến 0.7.
-- ======================================================================
ALTER TABLE BENHNHAN ADD CONSTRAINT CK_BENHNHAN_BHYTChiTra
CHECK (BHYTChiTra BETWEEN 0 AND 0.7);
GO
-- Thử 1: phải chạy được – Sửa được (đúng biên 0).
BEGIN TRAN;
UPDATE BENHNHAN SET BHYTChiTra = 0 WHERE MaBN = 'BN03';
SELECT MaBN, BHYTChiTra FROM BENHNHAN WHERE MaBN = 'BN03';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
UPDATE BENHNHAN SET BHYTChiTra = 0.8 WHERE MaBN = 'BN03';
ROLLBACK;
GO

-- ======================================================================
-- Câu 2.2 (0.5 điểm). Tình trạng thanh toán của đơn thuốc chỉ nhận một trong hai giá trị ‘Chưa thanh toán’ hoặc ‘Đã thanh toán’.
-- ======================================================================
ALTER TABLE DONTHUOC ADD CONSTRAINT CK_DONTHUOC_TinhTrangDT
CHECK (TinhTrangDT IN (N'Chưa thanh toán', N'Đã thanh toán'));
GO
-- Thử 1: phải chạy được – Sửa được.
BEGIN TRAN;
UPDATE DONTHUOC SET TinhTrangDT = N'Đã thanh toán' WHERE MaDT = 'DT06';
SELECT MaDT, TinhTrangDT FROM DONTHUOC WHERE MaDT = 'DT06';
ROLLBACK;
GO
-- Thử 2: phải bị chặn (báo lỗi)
BEGIN TRAN;
UPDATE DONTHUOC SET TinhTrangDT = N'Đã hủy' WHERE MaDT = 'DT06';
ROLLBACK;
GO

-- ======================================================================
-- Câu 2.3 (1 điểm). Trị giá của đơn thuốc (TriGiaDT) được tính bằng tổng thành tiền (ThanhTien) của các chi tiết thuộc đơn thuốc đó. Hãy viết trigger để tạo ràng buộc trên cho thao tác thêm mới một chi tiết đơn thuốc.
-- ======================================================================
CREATE TRIGGER trg_CTDT_Them_TriGiaDT
ON CHITIETDT
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE DONTHUOC
    SET TriGiaDT = ISNULL((SELECT SUM(c.ThanhTien)
                           FROM CHITIETDT c
                           WHERE c.MaDT = DONTHUOC.MaDT), 0)
    WHERE MaDT IN (SELECT MaDT FROM inserted);
    -- TongTienTT = trị giá sau BHYT (theo mô tả lược đồ) nên cập nhật luôn
    UPDATE DONTHUOC
    SET TongTienTT = TriGiaDT * (1 - BHYTChiTra)
    WHERE MaDT IN (SELECT MaDT FROM inserted);
END;
GO
-- Thử 1: chạy được, kết quả mong đợi: DT06|50000.0000|50000.0000 – DT06: TriGiaDT 45,000 → 50,000 (bệnh nhân không có BHYT nên TongTienTT = 50,000).
BEGIN TRAN;
INSERT INTO CHITIETDT VALUES ('DT06', 'T03', 5, 5000);
SELECT MaDT, TriGiaDT, TongTienTT FROM DONTHUOC WHERE MaDT = 'DT06';
ROLLBACK;
GO
-- Thử 2: chạy được, kết quả mong đợi: DT01|135000.0000|40500.0000 ; DT14|40000.0000|24000.0000 – Thêm 2 dòng vào 2 đơn: DT01 → 135,000 (BHYT 70% → trả 40,500); DT14 → 40,000 (BHYT 40% → trả 24,000).
BEGIN TRAN;
INSERT INTO CHITIETDT VALUES ('DT01', 'T05', 1, 30000), ('DT14', 'T03', 10, 10000);
SELECT MaDT, TriGiaDT, TongTienTT FROM DONTHUOC WHERE MaDT IN ('DT01', 'DT14');
ROLLBACK;
GO

-- ======================================================================
-- Câu 3.1 (1 điểm). Liệt kê thông tin các bác sĩ (mã, họ tên) thuộc chuyên khoa ‘Tai mũi họng’ cùng với thông tin các bệnh nhân (mã, họ tên) mà bác sĩ đó khám bệnh trong năm 2024.
-- ======================================================================
SELECT DISTINCT bs.MaBS, bs.HoTenBS, bn.MaBN, bn.HoTenBN
FROM BACSI bs
JOIN KHAMBENH kb ON kb.MaBS = bs.MaBS
JOIN BENHNHAN bn ON bn.MaBN = kb.MaBN
WHERE bs.ChuyenKhoa = N'Tai mũi họng'
  AND YEAR(kb.NgayKham) = 2024;
GO

-- ======================================================================
-- Câu 3.2 (1 điểm). Liệt kê các bệnh nhân (mã, họ tên) đã được khám bệnh trong năm 2024 nhưng không có đơn thuốc nào đã thanh toán có tổng tiền thanh toán từ 100,000 VNĐ trở lên.
-- ======================================================================
SELECT DISTINCT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
WHERE YEAR(kb.NgayKham) = 2024
  AND bn.MaBN NOT IN (SELECT kb2.MaBN
                      FROM KHAMBENH kb2
                      JOIN DONTHUOC dt ON dt.MaKB = kb2.MaKB
                      WHERE dt.TinhTrangDT = N'Đã thanh toán'
                        AND dt.TongTienTT >= 100000);
GO
-- Cách 2 (cùng kết quả):
SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
WHERE YEAR(kb.NgayKham) = 2024
EXCEPT
SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
JOIN DONTHUOC dt ON dt.MaKB = kb.MaKB
WHERE dt.TinhTrangDT = N'Đã thanh toán' AND dt.TongTienTT >= 100000;
GO

-- ======================================================================
-- Câu 3.3 (1 điểm). Tìm thông tin các đơn thuốc (mã đơn thuốc, mã khám bệnh) cấp trong năm 2024 đã được thanh toán và trong chi tiết đơn thuốc có tất cả các thuốc thuộc loại ‘Thuốc dị ứng’.
-- ======================================================================
SELECT dt.MaDT, dt.MaKB
FROM DONTHUOC dt
WHERE YEAR(dt.NgayCapThuoc) = 2024
  AND dt.TinhTrangDT = N'Đã thanh toán'
  AND NOT EXISTS (SELECT *
                  FROM THUOC t
                  WHERE t.LoaiThuoc = N'Thuốc dị ứng'
                    AND NOT EXISTS (SELECT *
                                    FROM CHITIETDT ct
                                    WHERE ct.MaDT = dt.MaDT
                                      AND ct.MaThuoc = t.MaThuoc));
GO
-- Cách 2 (cùng kết quả):
SELECT dt.MaDT, dt.MaKB
FROM DONTHUOC dt
JOIN CHITIETDT ct ON ct.MaDT = dt.MaDT
JOIN THUOC t ON t.MaThuoc = ct.MaThuoc
WHERE YEAR(dt.NgayCapThuoc) = 2024 AND dt.TinhTrangDT = N'Đã thanh toán'
  AND t.LoaiThuoc = N'Thuốc dị ứng'
GROUP BY dt.MaDT, dt.MaKB
HAVING COUNT(DISTINCT ct.MaThuoc) = (SELECT COUNT(*) FROM THUOC WHERE LoaiThuoc = N'Thuốc dị ứng');
GO

-- ======================================================================
-- Câu 3.4 (1 điểm). Với mỗi bệnh nhân không có thẻ bảo hiểm y tế, hãy cho biết số lượng đơn thuốc cấp trong năm 2024 đã được thanh toán. Thông tin hiển thị: Mã bệnh nhân, họ tên bệnh nhân, số lượng.
-- ======================================================================
SELECT bn.MaBN, bn.HoTenBN, COUNT(dt.MaDT) AS SoLuong
FROM BENHNHAN bn
LEFT JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
LEFT JOIN DONTHUOC dt ON dt.MaKB = kb.MaKB
                     AND YEAR(dt.NgayCapThuoc) = 2024
                     AND dt.TinhTrangDT = N'Đã thanh toán'
WHERE bn.SoBHYT IS NULL
GROUP BY bn.MaBN, bn.HoTenBN;
GO
-- Cách 2 (cùng kết quả):
SELECT bn.MaBN, bn.HoTenBN,
       (SELECT COUNT(*) FROM KHAMBENH kb JOIN DONTHUOC dt ON dt.MaKB = kb.MaKB
        WHERE kb.MaBN = bn.MaBN AND YEAR(dt.NgayCapThuoc) = 2024
          AND dt.TinhTrangDT = N'Đã thanh toán') AS SoLuong
FROM BENHNHAN bn
WHERE bn.SoBHYT IS NULL;
GO

-- ======================================================================
-- Câu 3.5 (1 điểm). Trong các bệnh nhân có số lần khám bệnh ít nhất, tìm bệnh nhân (mã, họ tên) có tổng số tiền đã thanh toán cho các đơn thuốc cấp trong năm 2024 ít hơn 100,000 VNĐ.
-- ======================================================================
SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
WHERE bn.MaBN IN (SELECT MaBN FROM KHAMBENH
                  GROUP BY MaBN
                  HAVING COUNT(*) <= ALL (SELECT COUNT(*) FROM KHAMBENH GROUP BY MaBN))
  AND (SELECT ISNULL(SUM(dt.TongTienTT), 0)
       FROM KHAMBENH kb
       JOIN DONTHUOC dt ON dt.MaKB = kb.MaKB
       WHERE kb.MaBN = bn.MaBN
         AND dt.TinhTrangDT = N'Đã thanh toán'
         AND YEAR(dt.NgayCapThuoc) = 2024) < 100000;
GO
