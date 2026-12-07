/* =====================================================================
   ĐỀ TỔNG HỢP ÔN THI THỰC HÀNH CƠ SỞ DỮ LIỆU – CSDL "QUẢN LÝ QUÁN CÀ PHÊ" (QLCF)
   Lời giải đầy đủ, chạy được từ trên xuống dưới trên SQL Server (đã chạy thử trên SQL Server 2025).
   Mở bằng SSMS -> Execute (F5) cả file, hoặc bôi đen từng câu rồi F5.
   Nếu chạy lại lần 2: bỏ comment 2 dòng dưới để xóa CSDL cũ.
   ===================================================================== */
-- USE master;
-- DROP DATABASE QLCF;
GO


/* ======================================================================
   Câu 1. Ngôn ngữ định nghĩa dữ liệu (DDL)
   ====================================================================== */

-- Câu 1.1: Tạo cơ sở dữ liệu tên QLCF, chuyển sang làm việc trên CSDL này.
-- Kiến thức: CREATE DATABASE, USE, GO
CREATE DATABASE QLCF;
GO
USE QLCF;
GO
GO

-- Câu 1.2: Tạo 5 quan hệ NHANVIEN, KHACHHANG, MON, HOADON, CTHD theo bảng thuộc tính, khai báo khóa chính, khóa ngoại. Khi xóa một hóa đơn thì các chi tiết của nó tự động bị xóa theo.
-- Kiến thức: CREATE TABLE, PRIMARY KEY, FOREIGN KEY ... REFERENCES, Khóa chính nhiều cột, ON DELETE CASCADE, NOT NULL, CONSTRAINT (đặt tên), Kiểu dữ liệu
CREATE TABLE NHANVIEN (
    MaNV     char(5)      PRIMARY KEY,      -- khóa chính khai báo mức cột
    HoTen    nvarchar(50) NOT NULL,
    GioiTinh nvarchar(3),
    NgaySinh smalldatetime,
    NgayVL   smalldatetime,
    ChucVu   nvarchar(20),
    Luong    money,
    MaQL     char(5)                         -- khóa ngoại tự tham chiếu: khai báo ở câu 1.3
);

CREATE TABLE KHACHHANG (
    MaKH     char(5)      PRIMARY KEY,
    HoTen    nvarchar(50) NOT NULL,
    SoDT     varchar(15),
    NgaySinh smalldatetime,
    NgayDK   smalldatetime,
    LoaiKH   nvarchar(20),
    DiemTL   int
);

CREATE TABLE MON (
    MaMon    char(5)      PRIMARY KEY,
    TenMon   nvarchar(50) NOT NULL,
    LoaiMon  nvarchar(20),
    DonGia   money
);

CREATE TABLE HOADON (
    SoHD      char(5)     PRIMARY KEY,
    NgayHD    smalldatetime,
    MaKH      char(5)     FOREIGN KEY REFERENCES KHACHHANG(MaKH),  -- khóa ngoại viết tắt mức cột
    MaNV      char(5),
    TongTien  money,
    PTTT      nvarchar(20),
    TrangThai nvarchar(20),
    CONSTRAINT FK_HD_NV FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV)  -- khóa ngoại mức bảng, có đặt tên
);

CREATE TABLE CTHD (
    SoHD      char(5),
    MaMon     char(5),
    SoLuong   int,
    ThanhTien money,
    CONSTRAINT PK_CTHD     PRIMARY KEY (SoHD, MaMon),                  -- khóa chính 2 thuộc tính
    CONSTRAINT FK_CTHD_HD  FOREIGN KEY (SoHD)  REFERENCES HOADON(SoHD) ON DELETE CASCADE,
    CONSTRAINT FK_CTHD_MON FOREIGN KEY (MaMon) REFERENCES MON(MaMon)
);
GO

-- Câu 1.3: Mỗi nhân viên có thể có một người quản lý trực tiếp (MaQL) cũng là một nhân viên. Khai báo khóa ngoại này bằng lệnh ALTER TABLE.
-- Kiến thức: ALTER TABLE ADD CONSTRAINT, FOREIGN KEY ... REFERENCES, Khóa ngoại tự tham chiếu
ALTER TABLE NHANVIEN
ADD CONSTRAINT FK_NV_QL FOREIGN KEY (MaQL) REFERENCES NHANVIEN(MaNV);
GO

-- Câu 1.4: Trên quan hệ MON: (a) thêm thuộc tính GhiChu kiểu varchar(20); (b) sửa kiểu dữ liệu GhiChu thành nvarchar(100); (c) đổi tên cột GhiChu thành MoTa; (d) xóa cột MoTa. Cuối cùng xem lại cấu trúc bảng MON.
-- Kiến thức: ALTER TABLE ADD (cột), ALTER COLUMN, sp_rename, DROP COLUMN, EXEC, INFORMATION_SCHEMA
ALTER TABLE MON ADD GhiChu varchar(20);               -- (a) thêm cột
GO
ALTER TABLE MON ALTER COLUMN GhiChu nvarchar(100);     -- (b) đổi kiểu dữ liệu
GO
EXEC sp_rename 'MON.GhiChu', 'MoTa', 'COLUMN';         -- (c) đổi tên cột
GO
ALTER TABLE MON DROP COLUMN MoTa;                      -- (d) xóa cột
GO
SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'MON';
GO

-- Câu 1.5: Tạo bảng NHATKY(MaNK, NoiDung, ThoiGian) để ghi nhật ký hệ thống: MaNK là số tự tăng bắt đầu từ 1, ThoiGian mặc định là thời điểm hiện tại.
-- Kiến thức: IDENTITY, DEFAULT, GETDATE()
CREATE TABLE NHATKY (
    MaNK     int IDENTITY(1,1) PRIMARY KEY,   -- tự tăng: 1, 2, 3, ...
    NoiDung  nvarchar(200),
    ThoiGian datetime DEFAULT GETDATE()       -- không nhập thì lấy giờ hiện tại
);
GO

/* ======================================================================
   Câu 2. Ràng buộc toàn vẹn (Constraint & Trigger)
   ====================================================================== */

-- Câu 2.1: Đơn giá của món có giá trị từ 10,000 đến 200,000.
-- Kiến thức: CHECK, BETWEEN, ALTER TABLE ADD CONSTRAINT
ALTER TABLE MON ADD CONSTRAINT CK_MON_DonGia CHECK (DonGia BETWEEN 10000 AND 200000);
GO

-- Câu 2.2: Trạng thái hóa đơn chỉ nhận ‘Chưa thanh toán’ hoặc ‘Đã thanh toán’; phương thức thanh toán chỉ nhận ‘Tiền mặt’ hoặc ‘Chuyển khoản’; loại khách hàng chỉ nhận ‘Thường’, ‘Thân thiết’, ‘VIP’; giới tính nhân viên chỉ là ‘Nam’ hoặc ‘Nữ’.
-- Kiến thức: CHECK, IN (danh sách), Chuỗi Unicode N'...'
ALTER TABLE HOADON    ADD CONSTRAINT CK_HD_TrangThai CHECK (TrangThai IN (N'Chưa thanh toán', N'Đã thanh toán'));
ALTER TABLE HOADON    ADD CONSTRAINT CK_HD_PTTT      CHECK (PTTT IN (N'Tiền mặt', N'Chuyển khoản'));
ALTER TABLE KHACHHANG ADD CONSTRAINT CK_KH_LoaiKH    CHECK (LoaiKH IN (N'Thường', N'Thân thiết', N'VIP'));
ALTER TABLE NHANVIEN  ADD CONSTRAINT CK_NV_GioiTinh  CHECK (GioiTinh IN (N'Nam', N'Nữ'));
GO

-- Câu 2.3: Nhân viên khi vào làm phải đủ 18 tuổi; số lượng món trong chi tiết hóa đơn phải lớn hơn 0.
-- Kiến thức: CHECK, DATEADD, CHECK nhiều thuộc tính
ALTER TABLE NHANVIEN ADD CONSTRAINT CK_NV_Tuoi18     CHECK (DATEADD(YEAR, 18, NgaySinh) <= NgayVL);
ALTER TABLE CTHD     ADD CONSTRAINT CK_CTHD_SoLuong  CHECK (SoLuong > 0);
GO

-- Câu 2.4: Số điện thoại khách hàng không được trùng nhau. Khi thêm khách hàng mới mà không nhập thì DiemTL = 0, LoaiKH = ‘Thường’. Khi thêm hóa đơn mà không nhập thì TongTien = 0, TrangThai = ‘Chưa thanh toán’, NgayHD = ngày hiện tại.
-- Kiến thức: UNIQUE, DEFAULT ... FOR, GETDATE()
ALTER TABLE KHACHHANG ADD CONSTRAINT UQ_KH_SoDT      UNIQUE (SoDT);
ALTER TABLE KHACHHANG ADD CONSTRAINT DF_KH_DiemTL    DEFAULT 0              FOR DiemTL;
ALTER TABLE KHACHHANG ADD CONSTRAINT DF_KH_LoaiKH    DEFAULT N'Thường'      FOR LoaiKH;
ALTER TABLE HOADON    ADD CONSTRAINT DF_HD_TongTien  DEFAULT 0              FOR TongTien;
ALTER TABLE HOADON    ADD CONSTRAINT DF_HD_TrangThai DEFAULT N'Chưa thanh toán' FOR TrangThai;
ALTER TABLE HOADON    ADD CONSTRAINT DF_HD_NgayHD    DEFAULT GETDATE()      FOR NgayHD;
GO

-- Câu 2.5: Thành tiền (ThanhTien) của mỗi chi tiết hóa đơn = số lượng (SoLuong) × đơn giá (DonGia) của món đó. Hãy viết trigger kiểm tra ràng buộc trên cho thao tác thêm mới và sửa một chi tiết hóa đơn. (giống câu 2.3 đề thi 2024-2025)
-- Kiến thức: CREATE TRIGGER, AFTER INSERT, UPDATE, inserted, IF EXISTS, ROLLBACK TRANSACTION, RAISERROR, SET NOCOUNT ON, Bảng tầm ảnh hưởng
CREATE TRIGGER trg_CTHD_KiemTraThanhTien
ON CTHD
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN MON m ON i.MaMon = m.MaMon
               WHERE i.ThanhTien IS NULL
                  OR i.ThanhTien <> i.SoLuong * m.DonGia)
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: ThanhTien phải bằng SoLuong * DonGia của món!', 16, 1);
        RETURN;
    END
END;
GO

-- Câu 2.6: Tổng tiền hóa đơn (TongTien) = tổng ThanhTien các chi tiết của hóa đơn đó. Viết trigger tự động cập nhật TongTien khi thêm, sửa, xóa chi tiết hóa đơn. (giống câu 2.3 đề 201/202 năm 2024-2025)
-- Kiến thức: CREATE TRIGGER, AFTER INSERT, UPDATE, DELETE, inserted, deleted, UNION, ISNULL, SUM, Truy vấn con tương quan, UPDATE
CREATE TRIGGER trg_CTHD_CapNhatTongTien
ON CTHD
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE HOADON
    SET TongTien = ISNULL((SELECT SUM(c.ThanhTien)
                           FROM CTHD c
                           WHERE c.SoHD = HOADON.SoHD), 0)
    WHERE SoHD IN (SELECT SoHD FROM inserted
                   UNION
                   SELECT SoHD FROM deleted);
END;
GO

-- Câu 2.7: Ngày lập hóa đơn (NgayHD) của khách hàng thành viên phải lớn hơn hoặc bằng ngày khách hàng đó đăng ký thành viên (NgayDK). Viết trigger cho các thao tác có thể vi phạm.
-- Kiến thức: CREATE TRIGGER, AFTER INSERT, UPDATE, UPDATE(cột), inserted, IF EXISTS, ROLLBACK TRANSACTION, RAISERROR, Bảng tầm ảnh hưởng
-- >> Trigger trên HOADON (thêm, sửa NgayHD/MaKH)
CREATE TRIGGER trg_HOADON_NgayHD
ON HOADON
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(NgayHD) OR UPDATE(MaKH)       -- chỉ kiểm tra khi 2 cột này có trong lệnh
    BEGIN
        IF EXISTS (SELECT 1
                   FROM inserted i
                   JOIN KHACHHANG k ON i.MaKH = k.MaKH
                   WHERE i.NgayHD < k.NgayDK)
        BEGIN
            ROLLBACK TRANSACTION;
            RAISERROR(N'Lỗi: Ngày hóa đơn phải >= ngày đăng ký thành viên của khách hàng!', 16, 1);
            RETURN;
        END
    END
END;
GO
-- >> Trigger trên KHACHHANG (sửa NgayDK)
CREATE TRIGGER trg_KHACHHANG_NgayDK
ON KHACHHANG
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(NgayDK)
    BEGIN
        IF EXISTS (SELECT 1
                   FROM inserted i
                   JOIN HOADON h ON h.MaKH = i.MaKH
                   WHERE h.NgayHD < i.NgayDK)
        BEGIN
            ROLLBACK TRANSACTION;
            RAISERROR(N'Lỗi: Khách hàng đã có hóa đơn trước ngày đăng ký mới!', 16, 1);
            RETURN;
        END
    END
END;
GO

-- Câu 2.8: Mỗi khi một hóa đơn bị xóa, tự động ghi một dòng vào bảng NHATKY với nội dung ‘Đã xóa hóa đơn <SoHD> (tổng tiền <TongTien>)’.
-- Kiến thức: CREATE TRIGGER, AFTER DELETE, deleted, INSERT INTO ... SELECT, FORMAT, Nối chuỗi +
CREATE TRIGGER trg_HOADON_GhiNhatKyXoa
ON HOADON
AFTER DELETE
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO NHATKY (NoiDung)
    SELECT N'Đã xóa hóa đơn ' + SoHD + N' (tổng tiền ' + FORMAT(TongTien, 'N0') + N')'
    FROM deleted;
END;
GO

/* ======================================================================
   Câu 3. Nhập liệu & kiểm tra ràng buộc (DML)
   ====================================================================== */

-- Câu 3.1: Nhập dữ liệu mẫu (bảng dữ liệu phía trên) cho 5 quan hệ. Sau khi nhập chi tiết hóa đơn, xem lại TongTien của các hóa đơn.
-- Kiến thức: SET DATEFORMAT, INSERT INTO ... VALUES, INSERT nhiều dòng, INSERT có danh sách cột, NULL, Chuỗi Unicode N'...'
SET DATEFORMAT DMY;   -- chuỗi ngày nhập theo dạng dd/mm/yyyy

INSERT INTO NHANVIEN VALUES
('NV01', N'Nguyễn Văn An', N'Nam', '15/03/1985', '10/01/2020', N'Quản lý', 15000000, NULL),
('NV02', N'Trần Thị Bích', N'Nữ', '22/07/1998', '01/05/2021', N'Thu ngân', 8000000, 'NV01'),
('NV03', N'Lê Hoàng Cường', N'Nam', '05/11/2000', '15/03/2022', N'Pha chế', 9000000, 'NV01'),
('NV04', N'Phạm Thu Dung', N'Nữ', '30/01/2002', '01/06/2023', N'Phục vụ', 6500000, 'NV02'),
('NV05', N'Võ Minh Em', N'Nam', '09/09/2003', '20/02/2024', N'Phục vụ', 6000000, 'NV02'),
('NV06', N'Đặng Gia Huy', N'Nam', '12/12/2001', '01/08/2024', N'Pha chế', 8500000, 'NV03');

-- Không nhập LoaiKH, DiemTL -> nhận DEFAULT ('Thường', 0)
INSERT INTO KHACHHANG (MaKH, HoTen, SoDT, NgaySinh, NgayDK) VALUES
('KH01', N'Nguyễn Minh Khang', '0901234567', '10/04/1995', '15/01/2023'),
('KH02', N'Trần Ngọc Lan', '0912345678', '20/08/2000', '10/06/2023'),
('KH03', N'Lê Thị Mai', '0987654321', '01/12/1999', '14/02/2024'),
('KH04', N'Phạm Quốc Nam', '0933111222', '05/05/1988', '20/05/2024'),
('KH05', N'Hồ Thanh Oanh', '0977888999', '28/02/2002', '01/09/2024'),
('KH06', N'Võ Hải Phong', '0868123456', '10/10/1997', '05/01/2025'),
('KH07', N'Bùi Kim Quyên', NULL, '06/06/2001', '08/03/2025');

INSERT INTO MON VALUES
('CF01', N'Cà phê đen', N'Cà phê', 25000),
('CF02', N'Cà phê sữa', N'Cà phê', 29000),
('CF03', N'Bạc xỉu', N'Cà phê', 32000),
('CF04', N'Cappuccino', N'Cà phê', 45000),
('TR01', N'Trà đào cam sả', N'Trà', 39000),
('TR02', N'Trà vải', N'Trà', 35000),
('TR03', N'Trà sữa trân châu', N'Trà', 42000),
('SN01', N'Sinh tố bơ', N'Sinh tố', 45000),
('SN02', N'Sinh tố xoài', N'Sinh tố', 40000),
('BN01', N'Bánh mì que', N'Bánh', 15000),
('BN02', N'Bánh flan', N'Bánh', 18000);

-- Không nhập TongTien -> DEFAULT 0, trigger 2.6 sẽ tự tính khi nhập CTHD
INSERT INTO HOADON (SoHD, NgayHD, MaKH, MaNV, PTTT, TrangThai) VALUES
('HD001', '05/03/2024', 'KH01', 'NV02', N'Tiền mặt', N'Đã thanh toán'),
('HD002', '18/03/2024', 'KH02', 'NV02', N'Chuyển khoản', N'Đã thanh toán'),
('HD003', '02/04/2024', 'KH03', 'NV04', N'Tiền mặt', N'Đã thanh toán'),
('HD004', '05/05/2024', 'KH02', 'NV03', N'Tiền mặt', N'Đã thanh toán'),
('HD005', '10/06/2024', NULL, 'NV04', N'Tiền mặt', N'Đã thanh toán'),
('HD006', '21/07/2024', 'KH01', 'NV05', N'Chuyển khoản', N'Đã thanh toán'),
('HD007', '15/08/2024', 'KH04', 'NV05', N'Tiền mặt', N'Đã thanh toán'),
('HD008', '09/10/2024', 'KH02', 'NV02', N'Chuyển khoản', N'Đã thanh toán'),
('HD009', '20/11/2024', 'KH05', 'NV03', N'Tiền mặt', N'Đã thanh toán'),
('HD010', '24/12/2024', 'KH01', 'NV02', N'Chuyển khoản', N'Đã thanh toán'),
('HD011', '31/12/2024', 'KH04', 'NV04', N'Tiền mặt', N'Đã thanh toán'),
('HD012', '10/01/2025', 'KH06', 'NV05', N'Chuyển khoản', N'Đã thanh toán'),
('HD013', '25/01/2025', 'KH01', 'NV02', N'Tiền mặt', N'Đã thanh toán'),
('HD014', '14/02/2025', 'KH03', 'NV04', N'Chuyển khoản', N'Đã thanh toán'),
('HD015', '08/03/2025', NULL, 'NV03', N'Tiền mặt', N'Chưa thanh toán'),
('HD016', '01/04/2025', 'KH02', 'NV05', N'Chuyển khoản', N'Chưa thanh toán');

INSERT INTO CTHD VALUES
('HD001', 'CF02', 2, 58000),
('HD001', 'TR01', 1, 39000),
('HD002', 'CF01', 1, 25000),
('HD002', 'BN01', 2, 30000),
('HD003', 'TR03', 2, 84000),
('HD003', 'SN01', 1, 45000),
('HD003', 'SN02', 1, 40000),
('HD004', 'CF01', 1, 25000),
('HD005', 'CF03', 1, 32000),
('HD006', 'TR02', 2, 70000),
('HD006', 'CF01', 1, 25000),
('HD007', 'CF04', 3, 135000),
('HD007', 'BN01', 3, 45000),
('HD008', 'TR02', 1, 35000),
('HD008', 'SN02', 2, 80000),
('HD009', 'CF02', 1, 29000),
('HD009', 'TR01', 1, 39000),
('HD010', 'TR03', 2, 84000),
('HD010', 'SN01', 1, 45000),
('HD010', 'SN02', 1, 40000),
('HD011', 'CF02', 2, 58000),
('HD012', 'TR01', 2, 78000),
('HD012', 'CF03', 1, 32000),
('HD013', 'CF02', 1, 29000),
('HD014', 'TR01', 1, 39000),
('HD014', 'TR02', 1, 35000),
('HD014', 'CF02', 1, 29000),
('HD015', 'SN01', 2, 90000),
('HD016', 'CF01', 2, 50000),
('HD016', 'BN01', 1, 15000);

SELECT SoHD, NgayHD, MaKH, TongTien FROM HOADON;
GO

-- Câu 3.2: Thử nhập các dữ liệu vi phạm sau và in ra thông báo lỗi (dùng TRY...CATCH):a) Món ‘NS01’ – Nước suối, đơn giá 5,000. b) Chi tiết (HD013, BN01, SL 2, ThanhTien 1,000). c) Hóa đơn HD099 ngày 01/01/2024 của KH06. d) Sửa ngày đăng ký của KH01 thành 01/01/2025. e) Khách hàng KH99 có số điện thoại trùng KH01. f) Nhân viên NV99 sinh 01/01/2010 vào làm 01/01/2024. g) Chi tiết hóa đơn với mã món không tồn tại ‘XX99’. h) Món trùng mã ‘CF01’. i) Món ‘XX01’ không có tên.
-- Kiến thức: TRY...CATCH, ERROR_MESSAGE(), PRINT, CHECK, UNIQUE, PRIMARY KEY, FOREIGN KEY ... REFERENCES, NOT NULL, Kiểm thử trigger
SET DATEFORMAT DMY;
BEGIN TRY  INSERT INTO MON VALUES ('NS01', N'Nước suối', N'Khác', 5000);
END TRY BEGIN CATCH PRINT N'a) ' + ERROR_MESSAGE(); END CATCH;

BEGIN TRY  INSERT INTO CTHD VALUES ('HD013', 'BN01', 2, 1000);
END TRY BEGIN CATCH PRINT N'b) ' + ERROR_MESSAGE(); END CATCH;

BEGIN TRY  INSERT INTO HOADON (SoHD, NgayHD, MaKH, MaNV) VALUES ('HD099', '01/01/2024', 'KH06', 'NV02');
END TRY BEGIN CATCH PRINT N'c) ' + ERROR_MESSAGE(); END CATCH;

BEGIN TRY  UPDATE KHACHHANG SET NgayDK = '01/01/2025' WHERE MaKH = 'KH01';
END TRY BEGIN CATCH PRINT N'd) ' + ERROR_MESSAGE(); END CATCH;

BEGIN TRY  INSERT INTO KHACHHANG (MaKH, HoTen, SoDT) VALUES ('KH99', N'Khách thử', '0901234567');
END TRY BEGIN CATCH PRINT N'e) ' + ERROR_MESSAGE(); END CATCH;

BEGIN TRY  INSERT INTO NHANVIEN VALUES ('NV99', N'Nhân viên thử', N'Nam', '01/01/2010', '01/01/2024', N'Phục vụ', 5000000, 'NV01');
END TRY BEGIN CATCH PRINT N'f) ' + ERROR_MESSAGE(); END CATCH;

BEGIN TRY  INSERT INTO CTHD VALUES ('HD001', 'XX99', 1, 10000);
END TRY BEGIN CATCH PRINT N'g) ' + ERROR_MESSAGE(); END CATCH;

BEGIN TRY  INSERT INTO MON VALUES ('CF01', N'Trùng mã', N'Cà phê', 20000);
END TRY BEGIN CATCH PRINT N'h) ' + ERROR_MESSAGE(); END CATCH;

BEGIN TRY  INSERT INTO MON (MaMon, TenMon) VALUES ('XX01', NULL);
END TRY BEGIN CATCH PRINT N'i) ' + ERROR_MESSAGE(); END CATCH;
GO

-- Câu 3.3: Trong một giao dịch (transaction): sửa số lượng ‘CF02’ của HD013 thành 3, xem TongTien; xóa hết chi tiết của HD013, xem TongTien; cuối cùng hoàn tác toàn bộ và xem lại.
-- Kiến thức: BEGIN TRANSACTION, ROLLBACK TRANSACTION, UPDATE, DELETE, Kiểm thử trigger
BEGIN TRANSACTION;
    UPDATE CTHD SET SoLuong = 3, ThanhTien = 3 * 29000
    WHERE SoHD = 'HD013' AND MaMon = 'CF02';
    SELECT SoHD, TongTien AS TongTien_SauSua FROM HOADON WHERE SoHD = 'HD013';

    DELETE FROM CTHD WHERE SoHD = 'HD013';
    SELECT SoHD, TongTien AS TongTien_SauXoa FROM HOADON WHERE SoHD = 'HD013';
ROLLBACK TRANSACTION;   -- hủy mọi thay đổi từ BEGIN TRANSACTION

SELECT SoHD, TongTien AS TongTien_SauRollback FROM HOADON WHERE SoHD = 'HD013';
GO

-- Câu 3.4: Cập nhật điểm tích lũy: DiemTL = (tổng TongTien các hóa đơn đã thanh toán của khách hàng) / 10,000, lấy phần nguyên.
-- Kiến thức: UPDATE, Truy vấn con tương quan, SUM, ISNULL, FLOOR, CAST
UPDATE KHACHHANG
SET DiemTL = CAST(FLOOR(ISNULL((SELECT SUM(h.TongTien)
                               FROM HOADON h
                               WHERE h.MaKH = KHACHHANG.MaKH
                                 AND h.TrangThai = N'Đã thanh toán'), 0) / 10000) AS int);

SELECT MaKH, HoTen, DiemTL FROM KHACHHANG;
GO

-- Câu 3.5: Xếp loại khách hàng: DiemTL ≥ 30 là ‘VIP’, từ 15 đến dưới 30 là ‘Thân thiết’, còn lại là ‘Thường’.
-- Kiến thức: UPDATE, CASE WHEN
UPDATE KHACHHANG
SET LoaiKH = CASE
                 WHEN DiemTL >= 30 THEN N'VIP'
                 WHEN DiemTL >= 15 THEN N'Thân thiết'
                 ELSE N'Thường'
             END;

SELECT MaKH, HoTen, DiemTL, LoaiKH FROM KHACHHANG;
GO

/* ======================================================================
   Câu 4. Truy vấn dữ liệu (DQL)
   ====================================================================== */

-- ---------- A. Truy vấn 1 bảng – điều kiện, sắp xếp, hàm ----------

-- Câu 4.1: Liệt kê các món (MaMon, TenMon, DonGia) loại ‘Trà’ có đơn giá từ 35,000 đến 40,000, sắp xếp theo đơn giá giảm dần.
-- Kiến thức: SELECT, WHERE, AND, BETWEEN, ORDER BY, DESC
SELECT MaMon, TenMon, DonGia
FROM MON
WHERE LoaiMon = N'Trà' AND DonGia BETWEEN 35000 AND 40000
ORDER BY DonGia DESC;
GO

-- Câu 4.2: Liệt kê các món có tên chứa chữ ‘sữa’ hoặc có mã bắt đầu bằng ‘SN’.
-- Kiến thức: LIKE, OR, Ký tự đại diện % _
SELECT MaMon, TenMon, LoaiMon
FROM MON
WHERE TenMon LIKE N'%sữa%' OR MaMon LIKE 'SN%';
GO

-- Câu 4.3: Liệt kê khách hàng chưa có số điện thoại hoặc đăng ký thành viên trong năm 2025. Cột số điện thoại hiển thị ‘(chưa có)’ nếu trống.
-- Kiến thức: IS NULL, YEAR, COALESCE, AS (bí danh), OR
SELECT MaKH, HoTen,
       COALESCE(SoDT, N'(chưa có)') AS SoDT,
       NgayDK
FROM KHACHHANG
WHERE SoDT IS NULL OR YEAR(NgayDK) = 2025;
GO

-- Câu 4.4: Cho biết các loại món khác nhau mà quán đang bán (không trùng lặp), sắp xếp theo tên loại.
-- Kiến thức: DISTINCT, ORDER BY
SELECT DISTINCT LoaiMon
FROM MON
ORDER BY LoaiMon;
GO

-- Câu 4.5: Với mỗi nhân viên, cho biết: mã, họ tên viết IN HOA, tên (từ cuối cùng của họ tên), tuổi hiện tại, số năm làm việc.
-- Kiến thức: UPPER, RIGHT, CHARINDEX, REVERSE, GETDATE(), YEAR, DATEDIFF
SELECT MaNV,
       UPPER(HoTen)                                     AS HoTenInHoa,
       RIGHT(HoTen, CHARINDEX(' ', REVERSE(HoTen)) - 1) AS Ten,
       YEAR(GETDATE()) - YEAR(NgaySinh)                 AS Tuoi,
       DATEDIFF(MONTH, NgayVL, GETDATE()) / 12          AS SoNamLamViec
FROM NHANVIEN;
GO

-- Câu 4.6: Với mỗi khách hàng có số điện thoại, cho biết: mã, họ tên viết thường, họ (từ đầu tiên), độ dài họ tên, đầu số (3 số đầu), số điện thoại định dạng ‘xxxx.xxx.xxx’, họ tên thay dấu cách bằng ‘_’, và họ tên sau khi cắt khoảng trắng thừa ở 2 đầu.
-- Kiến thức: LOWER, LEFT, LEN, SUBSTRING, REPLACE, LTRIM/RTRIM, CHARINDEX, Nối chuỗi +, IS NOT NULL
SELECT MaKH,
       LOWER(HoTen)                                  AS HoTenThuong,
       LEFT(HoTen, CHARINDEX(' ', HoTen) - 1)        AS Ho,
       LEN(HoTen)                                    AS DoDai,
       LEFT(SoDT, 3)                                 AS DauSo,
       SUBSTRING(SoDT, 1, 4) + '.' + SUBSTRING(SoDT, 5, 3) + '.' + SUBSTRING(SoDT, 8, 3) AS SoDT_DinhDang,
       REPLACE(HoTen, N' ', N'_')                    AS HoTen_Gach,
       LTRIM(RTRIM(N'   ' + HoTen + N'   '))         AS HoTen_DaCat   -- giả lập dữ liệu dư khoảng trắng
FROM KHACHHANG
WHERE SoDT IS NOT NULL;
GO

-- Câu 4.7: Liệt kê các hóa đơn lập trong quý 2 năm 2024: số hóa đơn, ngày lập dạng dd/mm/yyyy, ngày, tháng, khách hàng (ghi ‘Vãng lai’ nếu không có mã KH), tổng tiền (số nguyên).
-- Kiến thức: CONVERT, CAST, DAY, MONTH, YEAR, DATEPART, COALESCE
SELECT SoHD,
       CONVERT(varchar(10), NgayHD, 103)  AS NgayLap,     -- 103 = dd/mm/yyyy
       DAY(NgayHD)                        AS Ngay,
       MONTH(NgayHD)                      AS Thang,
       COALESCE(MaKH, N'Vãng lai')        AS KhachHang,
       CAST(TongTien AS int)              AS TongTien
FROM HOADON
WHERE YEAR(NgayHD) = 2024 AND DATEPART(QUARTER, NgayHD) = 2;
GO

-- Câu 4.8: a) Liệt kê 3 món đắt nhất. b) Liệt kê món đắt nhất (nếu nhiều món cùng giá cao nhất thì lấy hết). c) Liệt kê các món có giá bằng 1 trong 3 mức giá cao nhất.
-- Kiến thức: TOP, WITH TIES, ORDER BY, IN (truy vấn con), DISTINCT
-- >> a) TOP
SELECT TOP 3 MaMon, TenMon, DonGia
FROM MON
ORDER BY DonGia DESC;
GO
-- >> b) TOP ... WITH TIES
SELECT TOP 1 WITH TIES MaMon, TenMon, DonGia
FROM MON
ORDER BY DonGia DESC;
GO
-- >> c) IN + DISTINCT TOP
SELECT MaMon, TenMon, DonGia
FROM MON
WHERE DonGia IN (SELECT DISTINCT TOP 3 DonGia FROM MON ORDER BY DonGia DESC)
ORDER BY DonGia DESC;
GO

-- Câu 4.9: Phân khúc món theo giá: dưới 30,000 là ‘Bình dân’, từ 30,000 đến 40,000 là ‘Trung bình’, trên 40,000 là ‘Cao cấp’. Hiển thị mã, tên, giá, phân khúc, sắp xếp theo giá tăng dần.
-- Kiến thức: CASE WHEN, AS (bí danh), ORDER BY
SELECT MaMon, TenMon, DonGia,
       CASE
           WHEN DonGia < 30000  THEN N'Bình dân'
           WHEN DonGia <= 40000 THEN N'Trung bình'
           ELSE N'Cao cấp'
       END AS PhanKhuc
FROM MON
ORDER BY DonGia;
GO

-- ---------- B. Phép kết (JOIN) ----------

-- Câu 4.10: Liệt kê các hóa đơn trong năm 2024 thanh toán bằng ‘Chuyển khoản’: số hóa đơn, ngày, tên khách hàng, tên nhân viên lập, tổng tiền.
-- Kiến thức: INNER JOIN, Bí danh bảng, YEAR, AND
SELECT h.SoHD, h.NgayHD, k.HoTen AS KhachHang, n.HoTen AS NhanVien, h.TongTien
FROM HOADON h
JOIN KHACHHANG k ON h.MaKH = k.MaKH
JOIN NHANVIEN  n ON h.MaNV = n.MaNV
WHERE YEAR(h.NgayHD) = 2024 AND h.PTTT = N'Chuyển khoản';
GO

-- Câu 4.11: Liệt kê các món (MaMon, TenMon) mà khách hàng ‘Nguyễn Minh Khang’ đã gọi trong năm 2024 (không trùng).
-- Kiến thức: INNER JOIN, DISTINCT, YEAR
SELECT DISTINCT m.MaMon, m.TenMon
FROM KHACHHANG k
JOIN HOADON h ON k.MaKH  = h.MaKH
JOIN CTHD   c ON h.SoHD  = c.SoHD
JOIN MON    m ON c.MaMon = m.MaMon
WHERE k.HoTen = N'Nguyễn Minh Khang' AND YEAR(h.NgayHD) = 2024;
GO

-- Câu 4.12: Liệt kê mọi nhân viên kèm họ tên người quản lý trực tiếp (nhân viên không có quản lý vẫn hiển thị).
-- Kiến thức: SELF JOIN, LEFT JOIN, Bí danh bảng
SELECT nv.MaNV, nv.HoTen, nv.ChucVu, ql.HoTen AS NguoiQuanLy
FROM NHANVIEN nv
LEFT JOIN NHANVIEN ql ON nv.MaQL = ql.MaNV;
GO

-- Câu 4.13: Thống kê số hóa đơn mỗi nhân viên đã lập (kể cả nhân viên chưa lập hóa đơn nào), sắp xếp giảm dần.
-- Kiến thức: LEFT JOIN, COUNT, GROUP BY, ORDER BY
SELECT n.MaNV, n.HoTen, COUNT(h.SoHD) AS SoHoaDon
FROM NHANVIEN n
LEFT JOIN HOADON h ON n.MaNV = h.MaNV
GROUP BY n.MaNV, n.HoTen
ORDER BY SoHoaDon DESC;
GO

-- Câu 4.14: Tìm khách hàng chưa từng mua hàng. Làm bằng 4 cách: LEFT JOIN, RIGHT JOIN, NOT IN, NOT EXISTS. Giải thích vì sao câu NOT IN “ngây thơ” cuối cùng ra 0 dòng.
-- Kiến thức: LEFT JOIN, RIGHT JOIN, NOT IN, NOT EXISTS, IS NULL, Bẫy NULL
-- >> Cách 1 – LEFT JOIN
SELECT k.MaKH, k.HoTen
FROM KHACHHANG k
LEFT JOIN HOADON h ON k.MaKH = h.MaKH
WHERE h.SoHD IS NULL;
GO
-- >> Cách 2 – RIGHT JOIN
SELECT k.MaKH, k.HoTen
FROM HOADON h
RIGHT JOIN KHACHHANG k ON k.MaKH = h.MaKH
WHERE h.SoHD IS NULL;
GO
-- >> Cách 3 – NOT IN (loại NULL)
SELECT MaKH, HoTen
FROM KHACHHANG
WHERE MaKH NOT IN (SELECT MaKH FROM HOADON WHERE MaKH IS NOT NULL);
GO
-- >> Cách 4 – NOT EXISTS
SELECT k.MaKH, k.HoTen
FROM KHACHHANG k
WHERE NOT EXISTS (SELECT 1 FROM HOADON h WHERE h.MaKH = k.MaKH);
GO
-- >> Bẫy – NOT IN gặp NULL
SELECT MaKH, HoTen
FROM KHACHHANG
WHERE MaKH NOT IN (SELECT MaKH FROM HOADON);   -- ra 0 dòng!
GO

-- Câu 4.15: Đối chiếu khách hàng – hóa đơn: liệt kê các khách hàng chưa có hóa đơn và các hóa đơn không gắn với khách hàng nào, trong cùng một kết quả.
-- Kiến thức: FULL JOIN, IS NULL, OR
SELECT k.MaKH, k.HoTen, h.SoHD, h.NgayHD
FROM KHACHHANG k
FULL OUTER JOIN HOADON h ON k.MaKH = h.MaKH
WHERE k.MaKH IS NULL OR h.SoHD IS NULL;
GO

-- Câu 4.16: Liệt kê các cặp (mã khách hàng, mã món) cho mọi khách hàng và mọi món loại ‘Bánh’ (tích Descartes). Cho biết có bao nhiêu cặp.
-- Kiến thức: CROSS JOIN, COUNT, ORDER BY
SELECT k.MaKH, m.MaMon
FROM KHACHHANG k
CROSS JOIN MON m
WHERE m.LoaiMon = N'Bánh'
ORDER BY k.MaKH, m.MaMon;

SELECT COUNT(*) AS SoCap
FROM KHACHHANG CROSS JOIN MON
WHERE MON.LoaiMon = N'Bánh';
GO

-- ---------- C. Truy vấn lồng & phép toán tập hợp ----------

-- Câu 4.17: Tìm các món loại ‘Cà phê’ không bán được trong năm 2025.
-- Kiến thức: NOT IN, IN (truy vấn con), INNER JOIN, YEAR
SELECT MaMon, TenMon
FROM MON
WHERE LoaiMon = N'Cà phê'
  AND MaMon NOT IN (SELECT c.MaMon
                    FROM CTHD c
                    JOIN HOADON h ON c.SoHD = h.SoHD
                    WHERE YEAR(h.NgayHD) = 2025);
GO

-- Câu 4.18: Tìm khách hàng mua hàng trong cả năm 2024 và năm 2025.
-- Kiến thức: INTERSECT, IN (truy vấn con), IS NOT NULL, Bẫy NULL
-- >> Cách 1 – INTERSECT
SELECT MaKH FROM HOADON WHERE YEAR(NgayHD) = 2024 AND MaKH IS NOT NULL
INTERSECT
SELECT MaKH FROM HOADON WHERE YEAR(NgayHD) = 2025;
GO
-- >> Cách 2 – IN ... AND IN (kèm họ tên)
SELECT MaKH, HoTen
FROM KHACHHANG
WHERE MaKH IN (SELECT MaKH FROM HOADON WHERE YEAR(NgayHD) = 2024)
  AND MaKH IN (SELECT MaKH FROM HOADON WHERE YEAR(NgayHD) = 2025);
GO

-- Câu 4.19: Tìm khách hàng có mua trong năm 2024 nhưng không mua trong năm 2025.
-- Kiến thức: EXCEPT, EXISTS, NOT EXISTS, Truy vấn con tương quan
-- >> Cách 1 – EXCEPT
SELECT MaKH FROM HOADON WHERE YEAR(NgayHD) = 2024 AND MaKH IS NOT NULL
EXCEPT
SELECT MaKH FROM HOADON WHERE YEAR(NgayHD) = 2025;
GO
-- >> Cách 2 – EXISTS / NOT EXISTS
SELECT k.MaKH, k.HoTen
FROM KHACHHANG k
WHERE EXISTS     (SELECT 1 FROM HOADON h WHERE h.MaKH = k.MaKH AND YEAR(h.NgayHD) = 2024)
  AND NOT EXISTS (SELECT 1 FROM HOADON h WHERE h.MaKH = k.MaKH AND YEAR(h.NgayHD) = 2025);
GO

-- Câu 4.20: a) Gộp danh sách nhân viên và khách hàng có họ ‘Nguyễn’ (mã, họ tên, vai trò). b) Liệt kê loại món của các món giá từ 40,000 trở lên, nối với loại món của các món có mã bắt đầu ‘SN’ – giữ cả dòng trùng.
-- Kiến thức: UNION, UNION ALL, LIKE, AS (bí danh)
-- >> a) UNION
SELECT MaNV AS Ma, HoTen, N'Nhân viên' AS VaiTro FROM NHANVIEN  WHERE HoTen LIKE N'Nguyễn%'
UNION
SELECT MaKH,       HoTen, N'Khách hàng'          FROM KHACHHANG WHERE HoTen LIKE N'Nguyễn%';
GO
-- >> b) UNION ALL
SELECT LoaiMon FROM MON WHERE DonGia >= 40000
UNION ALL
SELECT LoaiMon FROM MON WHERE MaMon LIKE 'SN%';
GO

-- Câu 4.21: a) Tìm các món có đơn giá lớn hơn tất cả các món loại ‘Trà’. b) Tìm các món loại ‘Cà phê’ có đơn giá lớn hơn ít nhất một món loại ‘Trà’.
-- Kiến thức: ALL, ANY / SOME, Truy vấn con
-- >> a) > ALL
SELECT MaMon, TenMon, DonGia
FROM MON
WHERE DonGia > ALL (SELECT DonGia FROM MON WHERE LoaiMon = N'Trà');
GO
-- >> b) > ANY
SELECT MaMon, TenMon, DonGia
FROM MON
WHERE LoaiMon = N'Cà phê'
  AND DonGia > ANY (SELECT DonGia FROM MON WHERE LoaiMon = N'Trà');
GO

-- Câu 4.22: Liệt kê các hóa đơn có tổng tiền lớn hơn tổng tiền trung bình của tất cả hóa đơn (hiển thị kèm giá trị trung bình).
-- Kiến thức: AVG, Truy vấn con, ORDER BY
SELECT SoHD, TongTien,
       (SELECT AVG(TongTien) FROM HOADON) AS TrungBinh
FROM HOADON
WHERE TongTien > (SELECT AVG(TongTien) FROM HOADON)
ORDER BY TongTien DESC;
GO

-- Câu 4.23: Với mỗi khách hàng, tìm hóa đơn có tổng tiền lớn nhất của khách hàng đó.
-- Kiến thức: Truy vấn con tương quan, MAX, IS NOT NULL, ORDER BY
SELECT h1.MaKH, h1.SoHD, h1.TongTien
FROM HOADON h1
WHERE h1.MaKH IS NOT NULL
  AND h1.TongTien = (SELECT MAX(h2.TongTien)
                     FROM HOADON h2
                     WHERE h2.MaKH = h1.MaKH)
ORDER BY h1.MaKH;
GO

-- ---------- D. Gom nhóm (GROUP BY – HAVING) ----------

-- Câu 4.24: Thống kê theo loại món: số món, giá cao nhất, giá thấp nhất, giá trung bình (làm tròn đến hàng nghìn).
-- Kiến thức: GROUP BY, COUNT, MAX, MIN, AVG, ROUND
SELECT LoaiMon,
       COUNT(*)               AS SoMon,
       MAX(DonGia)            AS GiaCaoNhat,
       MIN(DonGia)            AS GiaThapNhat,
       ROUND(AVG(DonGia), -3) AS GiaTB_LamTron
FROM MON
GROUP BY LoaiMon;
GO

-- Câu 4.25: Tính doanh thu (các hóa đơn đã thanh toán) của từng tháng trong năm 2024, chỉ hiển thị các tháng có doanh thu trên 100,000, sắp xếp theo tháng.
-- Kiến thức: GROUP BY, HAVING, SUM, COUNT, MONTH, YEAR, WHERE vs HAVING
SELECT MONTH(NgayHD) AS Thang,
       COUNT(*)      AS SoHD,
       SUM(TongTien) AS DoanhThu
FROM HOADON
WHERE YEAR(NgayHD) = 2024 AND TrangThai = N'Đã thanh toán'
GROUP BY MONTH(NgayHD)
HAVING SUM(TongTien) > 100000
ORDER BY Thang;
GO

-- Câu 4.26: Với mỗi khách hàng (kể cả chưa mua), cho biết: số hóa đơn, số món khác nhau đã gọi, tổng chi tiêu.
-- Kiến thức: COUNT(DISTINCT), SUM, ISNULL, LEFT JOIN, GROUP BY, Bẫy cộng trùng
SELECT k.MaKH, k.HoTen,
       COUNT(DISTINCT h.SoHD)      AS SoHoaDon,
       COUNT(DISTINCT c.MaMon)     AS SoMonKhacNhau,
       ISNULL(SUM(c.ThanhTien), 0) AS TongChiTieu
FROM KHACHHANG k
LEFT JOIN HOADON h ON k.MaKH = h.MaKH
LEFT JOIN CTHD   c ON h.SoHD = c.SoHD
GROUP BY k.MaKH, k.HoTen;
GO

-- Câu 4.27: Tìm các hóa đơn có ít nhất 3 món khác nhau.
-- Kiến thức: GROUP BY, HAVING, COUNT
SELECT SoHD, COUNT(MaMon) AS SoMon
FROM CTHD
GROUP BY SoHD
HAVING COUNT(MaMon) >= 3;
GO

-- ---------- E. Dạng “nhiều nhất / ít nhất / trong mỗi nhóm” ----------

-- Câu 4.28: Tìm nhân viên lập nhiều hóa đơn nhất trong năm 2024 (làm 3 cách).
-- Kiến thức: ALL, TOP, WITH TIES, MAX, Bảng dẫn xuất, GROUP BY, HAVING, COUNT
-- >> Cách 1 – HAVING ... >= ALL
SELECT n.MaNV, n.HoTen, COUNT(*) AS SoHD
FROM NHANVIEN n
JOIN HOADON h ON n.MaNV = h.MaNV
WHERE YEAR(h.NgayHD) = 2024
GROUP BY n.MaNV, n.HoTen
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM HOADON
                        WHERE YEAR(NgayHD) = 2024
                        GROUP BY MaNV);
GO
-- >> Cách 2 – TOP 1 WITH TIES
SELECT TOP 1 WITH TIES n.MaNV, n.HoTen, COUNT(*) AS SoHD
FROM NHANVIEN n
JOIN HOADON h ON n.MaNV = h.MaNV
WHERE YEAR(h.NgayHD) = 2024
GROUP BY n.MaNV, n.HoTen
ORDER BY COUNT(*) DESC;
GO
-- >> Cách 3 – = MAX của bảng dẫn xuất
SELECT n.MaNV, n.HoTen, COUNT(*) AS SoHD
FROM NHANVIEN n
JOIN HOADON h ON n.MaNV = h.MaNV
WHERE YEAR(h.NgayHD) = 2024
GROUP BY n.MaNV, n.HoTen
HAVING COUNT(*) = (SELECT MAX(t.SoLuong)
                   FROM (SELECT COUNT(*) AS SoLuong
                         FROM HOADON
                         WHERE YEAR(NgayHD) = 2024
                         GROUP BY MaNV) AS t);
GO

-- Câu 4.29: Tìm món bán chạy nhất (tổng số lượng bán ra nhiều nhất).
-- Kiến thức: TOP, WITH TIES, SUM, GROUP BY, ORDER BY
SELECT TOP 1 WITH TIES m.MaMon, m.TenMon, SUM(c.SoLuong) AS TongSL
FROM MON m
JOIN CTHD c ON m.MaMon = c.MaMon
GROUP BY m.MaMon, m.TenMon
ORDER BY SUM(c.SoLuong) DESC;
GO

-- Câu 4.30: Trong mỗi loại món, tìm món có tổng số lượng bán ra nhiều nhất.
-- Kiến thức: ALL, Truy vấn con tương quan, GROUP BY, HAVING, SUM
SELECT m.LoaiMon, m.MaMon, m.TenMon, SUM(c.SoLuong) AS TongSL
FROM MON m
JOIN CTHD c ON m.MaMon = c.MaMon
GROUP BY m.LoaiMon, m.MaMon, m.TenMon
HAVING SUM(c.SoLuong) >= ALL (SELECT SUM(c2.SoLuong)
                              FROM MON m2
                              JOIN CTHD c2 ON m2.MaMon = c2.MaMon
                              WHERE m2.LoaiMon = m.LoaiMon      -- tương quan: cùng loại
                              GROUP BY m2.MaMon)
ORDER BY m.LoaiMon;
GO

-- Câu 4.31: Tháng nào trong năm 2024 có doanh thu (đã thanh toán) cao nhất?
-- Kiến thức: TOP, WITH TIES, GROUP BY, MONTH, SUM
SELECT TOP 1 WITH TIES MONTH(NgayHD) AS Thang, SUM(TongTien) AS DoanhThu
FROM HOADON
WHERE YEAR(NgayHD) = 2024 AND TrangThai = N'Đã thanh toán'
GROUP BY MONTH(NgayHD)
ORDER BY SUM(TongTien) DESC;
GO

-- Câu 4.32: Trong các khách hàng có số lần mua hàng nhiều nhất, tìm khách hàng (mã, họ tên) có tổng tiền đã thanh toán trong năm 2024 nhiều hơn 300,000. (đúng dạng câu 3.5 đề thi 2024-2025)
-- Kiến thức: IN (truy vấn con), ALL, GROUP BY, HAVING, SUM, COUNT, Truy vấn lồng nhiều cấp
SELECT k.MaKH, k.HoTen, SUM(h.TongTien) AS TongTien2024
FROM KHACHHANG k
JOIN HOADON h ON k.MaKH = h.MaKH
WHERE YEAR(h.NgayHD) = 2024
  AND h.TrangThai = N'Đã thanh toán'
  AND k.MaKH IN (SELECT MaKH                          -- (1) nhóm KH mua nhiều lần nhất
                 FROM HOADON
                 WHERE MaKH IS NOT NULL
                 GROUP BY MaKH
                 HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                                         FROM HOADON
                                         WHERE MaKH IS NOT NULL
                                         GROUP BY MaKH))
GROUP BY k.MaKH, k.HoTen
HAVING SUM(h.TongTien) > 300000;                      -- (2) lọc theo tổng tiền
GO

-- ---------- F. Phép chia (“… tất cả …”) ----------

-- Câu 4.33: Tìm khách hàng (mã, họ tên) đã gọi tất cả các món loại ‘Trà’ (làm 3 cách).
-- Kiến thức: Phép chia, NOT EXISTS, EXCEPT, COUNT(DISTINCT), GROUP BY, HAVING, Truy vấn con tương quan
-- >> Cách 1 – NOT EXISTS lồng NOT EXISTS
SELECT k.MaKH, k.HoTen
FROM KHACHHANG k
WHERE NOT EXISTS (SELECT 1
                  FROM MON m
                  WHERE m.LoaiMon = N'Trà'
                    AND NOT EXISTS (SELECT 1
                                    FROM HOADON h
                                    JOIN CTHD c ON h.SoHD = c.SoHD
                                    WHERE h.MaKH  = k.MaKH
                                      AND c.MaMon = m.MaMon));
GO
-- >> Cách 2 – NOT EXISTS + EXCEPT
SELECT k.MaKH, k.HoTen
FROM KHACHHANG k
WHERE NOT EXISTS (SELECT MaMon FROM MON WHERE LoaiMon = N'Trà'
                  EXCEPT
                  SELECT c.MaMon
                  FROM HOADON h JOIN CTHD c ON h.SoHD = c.SoHD
                  WHERE h.MaKH = k.MaKH);
GO
-- >> Cách 3 – GROUP BY + HAVING COUNT
SELECT k.MaKH, k.HoTen
FROM KHACHHANG k
JOIN HOADON h ON k.MaKH  = h.MaKH
JOIN CTHD   c ON h.SoHD  = c.SoHD
JOIN MON    m ON c.MaMon = m.MaMon
WHERE m.LoaiMon = N'Trà'
GROUP BY k.MaKH, k.HoTen
HAVING COUNT(DISTINCT c.MaMon) = (SELECT COUNT(*) FROM MON WHERE LoaiMon = N'Trà');
GO

-- Câu 4.34: Tìm các hóa đơn có đủ tất cả các món loại ‘Sinh tố’.
-- Kiến thức: Phép chia, NOT EXISTS, Truy vấn con tương quan
SELECT h.SoHD, h.NgayHD, h.MaKH
FROM HOADON h
WHERE NOT EXISTS (SELECT 1
                  FROM MON m
                  WHERE m.LoaiMon = N'Sinh tố'
                    AND NOT EXISTS (SELECT 1
                                    FROM CTHD c
                                    WHERE c.SoHD  = h.SoHD
                                      AND c.MaMon = m.MaMon));
GO

-- Câu 4.35: Liệt kê các cặp (khách hàng, món Trà) mà khách hàng đó chưa từng gọi. Đối chiếu với câu 4.33.
-- Kiến thức: CROSS JOIN, EXCEPT, Phép chia, ORDER BY
SELECT k.MaKH, m.MaMon
FROM KHACHHANG k CROSS JOIN MON m
WHERE m.LoaiMon = N'Trà'
EXCEPT
SELECT h.MaKH, c.MaMon
FROM HOADON h JOIN CTHD c ON h.SoHD = c.SoHD
ORDER BY MaKH, MaMon;
GO

/* ======================================================================
   Câu 5. Cập nhật & xóa dữ liệu (DML nâng cao)
   ====================================================================== */

-- Câu 5.1: Tạo bảng MON_BK chứa toàn bộ dữ liệu của MON (sao lưu). Tạo bảng MON_BANH(MaMon, TenMon, DonGia) rồi chép các món loại ‘Bánh’ từ MON sang.
-- Kiến thức: SELECT INTO, INSERT INTO ... SELECT, CREATE TABLE
SELECT * INTO MON_BK FROM MON;          -- tự tạo bảng mới + chép dữ liệu

CREATE TABLE MON_BANH (
    MaMon  char(5) PRIMARY KEY,
    TenMon nvarchar(50),
    DonGia money
);
INSERT INTO MON_BANH (MaMon, TenMon, DonGia)  -- bảng phải có sẵn
SELECT MaMon, TenMon, DonGia FROM MON WHERE LoaiMon = N'Bánh';

SELECT * FROM MON_BANH;
GO

-- Câu 5.2: Trên bảng MON_BK, tăng 5% đơn giá các món loại ‘Sinh tố’.
-- Kiến thức: UPDATE, WHERE
UPDATE MON_BK
SET DonGia = DonGia * 1.05
WHERE LoaiMon = N'Sinh tố';

SELECT MaMon, TenMon, DonGia FROM MON_BK WHERE LoaiMon = N'Sinh tố';
GO

-- Câu 5.3: Tăng 10% lương cho các nhân viên lập từ 4 hóa đơn trở lên trong năm 2024.
-- Kiến thức: UPDATE, IN (truy vấn con), GROUP BY, HAVING, COUNT
UPDATE NHANVIEN
SET Luong = Luong * 1.1
WHERE MaNV IN (SELECT MaNV
               FROM HOADON
               WHERE YEAR(NgayHD) = 2024
               GROUP BY MaNV
               HAVING COUNT(*) >= 4);

SELECT MaNV, HoTen, Luong FROM NHANVIEN;
GO

-- Câu 5.4: Cộng thêm 1 điểm tích lũy cho các khách hàng có hóa đơn ngày 24/12/2024 (dùng cú pháp UPDATE ... FROM ... JOIN).
-- Kiến thức: UPDATE ... FROM JOIN, INNER JOIN, Định dạng ngày 'yyyymmdd'
UPDATE k
SET DiemTL = k.DiemTL + 1
FROM KHACHHANG k
JOIN HOADON h ON k.MaKH = h.MaKH
WHERE h.NgayHD = '20241224';     -- 'yyyymmdd' luôn đúng, không phụ thuộc DATEFORMAT

SELECT MaKH, HoTen, DiemTL FROM KHACHHANG WHERE MaKH = 'KH01';
GO

-- Câu 5.5: Trên bảng MON_BK, xóa các món chưa từng được bán. Cho biết số món còn lại.
-- Kiến thức: DELETE, NOT IN, COUNT
DELETE FROM MON_BK
WHERE MaMon NOT IN (SELECT MaMon FROM CTHD);

SELECT COUNT(*) AS SoMonConLai FROM MON_BK;
GO

-- Câu 5.6: Xóa các hóa đơn chưa thanh toán của khách vãng lai. Kiểm tra chi tiết của hóa đơn đó và bảng NHATKY.
-- Kiến thức: DELETE, ON DELETE CASCADE, IS NULL, deleted, IDENTITY
DELETE FROM HOADON
WHERE MaKH IS NULL AND TrangThai = N'Chưa thanh toán';

SELECT * FROM CTHD WHERE SoHD = 'HD015';   -- 0 dòng: đã xóa dây chuyền (ON DELETE CASCADE)
SELECT MaNK, NoiDung FROM NHATKY;          -- trigger 2.8 đã ghi nhật ký
GO

/* ======================================================================
   Câu 6. T-SQL, VIEW, Procedure, Function & quản trị ràng buộc
   ====================================================================== */

-- Câu 6.1: Viết khối lệnh T-SQL: khai báo biến tháng 12, năm 2024, chỉ tiêu 200,000; tính doanh thu tháng đó vào biến; nếu đạt chỉ tiêu thì in ‘đạt chỉ tiêu’ kèm doanh thu, ngược lại in số tiền còn thiếu.
-- Kiến thức: DECLARE, SET, SELECT @biến =, IF...ELSE, BEGIN...END, PRINT, CAST, FORMAT
DECLARE @Thang int = 12, @Nam int = 2024;
DECLARE @DoanhThu money, @ChiTieu money;
SET @ChiTieu = 200000;

SELECT @DoanhThu = SUM(TongTien)
FROM HOADON
WHERE MONTH(NgayHD) = @Thang AND YEAR(NgayHD) = @Nam AND TrangThai = N'Đã thanh toán';

IF @DoanhThu >= @ChiTieu
    PRINT N'Tháng ' + CAST(@Thang AS nvarchar(2)) + N'/' + CAST(@Nam AS nvarchar(4))
        + N': đạt chỉ tiêu, doanh thu ' + FORMAT(@DoanhThu, 'N0') + N' đ';
ELSE
BEGIN
    PRINT N'Chưa đạt chỉ tiêu, còn thiếu ' + FORMAT(@ChiTieu - @DoanhThu, 'N0') + N' đ';
END
GO

-- Câu 6.2: Dùng vòng lặp WHILE in doanh thu (đã thanh toán) của từng quý năm 2024.
-- Kiến thức: WHILE, DECLARE, SET, DATEPART, ISNULL, PRINT
DECLARE @Quy int = 1, @DT money;
WHILE @Quy <= 4
BEGIN
    SELECT @DT = ISNULL(SUM(TongTien), 0)
    FROM HOADON
    WHERE YEAR(NgayHD) = 2024 AND DATEPART(QUARTER, NgayHD) = @Quy
      AND TrangThai = N'Đã thanh toán';

    PRINT N'Quý ' + CAST(@Quy AS nvarchar(1)) + N': ' + FORMAT(@DT, 'N0') + N' đ';
    SET @Quy = @Quy + 1;
END
GO

-- Câu 6.3: Minh họa xử lý lỗi: (a) bắt lỗi chia cho 0, in mã lỗi và nội dung lỗi; (b) tự phát sinh lỗi bằng THROW rồi bắt lại.
-- Kiến thức: TRY...CATCH, THROW, ERROR_NUMBER(), ERROR_MESSAGE(), PRINT
BEGIN TRY
    DECLARE @x int = 10 / 0;
END TRY
BEGIN CATCH
    PRINT N'a) Mã lỗi ' + CAST(ERROR_NUMBER() AS nvarchar(10)) + N': ' + ERROR_MESSAGE();
END CATCH;

BEGIN TRY
    THROW 50001, N'Lỗi tự định nghĩa bằng THROW', 1;
END TRY
BEGIN CATCH
    PRINT N'b) Mã lỗi ' + CAST(ERROR_NUMBER() AS nvarchar(10)) + N': ' + ERROR_MESSAGE();
END CATCH;
GO

-- Câu 6.4: Tạo view v_MonCaPhe gồm (MaMon, TenMon, DonGia) của các món loại ‘Cà phê’. Viết trigger INSTEAD OF để khi thêm món qua view thì món mới tự mang loại ‘Cà phê’. Thử thêm ‘CF05 – Cà phê muối – 35,000’.
-- Kiến thức: CREATE VIEW, INSTEAD OF, CREATE TRIGGER, inserted, INSERT INTO ... SELECT
-- >> Tạo view
CREATE VIEW v_MonCaPhe
AS
SELECT MaMon, TenMon, DonGia
FROM MON
WHERE LoaiMon = N'Cà phê';
GO
-- >> Trigger INSTEAD OF
CREATE TRIGGER trg_v_MonCaPhe_Insert
ON v_MonCaPhe
INSTEAD OF INSERT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO MON (MaMon, TenMon, LoaiMon, DonGia)
    SELECT MaMon, TenMon, N'Cà phê', DonGia
    FROM inserted;
END;
GO
-- >> Thử
INSERT INTO v_MonCaPhe VALUES ('CF05', N'Cà phê muối', 35000);
SELECT * FROM v_MonCaPhe;
GO

-- Câu 6.5: Tạo thủ tục sp_DoanhThuThang nhận tháng, năm và trả về doanh thu (đã thanh toán) của tháng đó. Gọi thủ tục cho tháng 12/2024.
-- Kiến thức: CREATE PROCEDURE, EXEC, Tham số @
-- >> Tạo thủ tục
CREATE PROCEDURE sp_DoanhThuThang
    @Thang int,
    @Nam   int
AS
BEGIN
    SELECT @Thang AS Thang, @Nam AS Nam,
           ISNULL(SUM(TongTien), 0) AS DoanhThu
    FROM HOADON
    WHERE MONTH(NgayHD) = @Thang AND YEAR(NgayHD) = @Nam
      AND TrangThai = N'Đã thanh toán';
END;
GO
-- >> Gọi
EXEC sp_DoanhThuThang 12, 2024;
GO

-- Câu 6.6: Tạo hàm fn_SoHoaDon(@MaKH) trả về số hóa đơn của một khách hàng; dùng hàm này để liệt kê mọi khách hàng kèm số hóa đơn.
-- Kiến thức: CREATE FUNCTION, RETURNS / RETURN, COUNT
-- >> Tạo hàm
CREATE FUNCTION fn_SoHoaDon (@MaKH char(5))
RETURNS int
AS
BEGIN
    RETURN (SELECT COUNT(*) FROM HOADON WHERE MaKH = @MaKH);
END;
GO
-- >> Dùng hàm
SELECT MaKH, HoTen, dbo.fn_SoHoaDon(MaKH) AS SoHoaDon
FROM KHACHHANG;
GO

-- Câu 6.7: Quản trị ràng buộc & đối tượng: (a) thử thêm ràng buộc lương tối thiểu 7,000,000 cho NHANVIEN – giải thích lỗi; (b) thêm lại ràng buộc đó nhưng không kiểm tra dữ liệu cũ; (c) tạm tắt rồi bật lại ràng buộc và trigger trg_HOADON_NgayHD; (d) xóa ràng buộc vừa thêm, xóa trigger INSTEAD OF và view; (e) xóa nhanh dữ liệu MON_BK rồi xóa 2 bảng MON_BK, MON_BANH.
-- Kiến thức: WITH NOCHECK, NOCHECK / CHECK CONSTRAINT, DISABLE / ENABLE TRIGGER, DROP CONSTRAINT, DROP TRIGGER, DROP VIEW, TRUNCATE TABLE, DROP TABLE, DROP DATABASE, TRY...CATCH
-- (a) WITH CHECK (mặc định): kiểm tra cả dữ liệu cũ -> lỗi vì NV04, NV05 lương < 7 triệu
BEGIN TRY
    ALTER TABLE NHANVIEN ADD CONSTRAINT CK_NV_LuongToiThieu CHECK (Luong >= 7000000);
END TRY
BEGIN CATCH
    PRINT N'(a) ' + ERROR_MESSAGE();
END CATCH;

-- (b) WITH NOCHECK: chỉ áp dụng cho dữ liệu thêm/sửa từ nay về sau
ALTER TABLE NHANVIEN WITH NOCHECK
ADD CONSTRAINT CK_NV_LuongToiThieu CHECK (Luong >= 7000000);

-- (c) tắt / bật ràng buộc và trigger
ALTER TABLE NHANVIEN NOCHECK CONSTRAINT CK_NV_LuongToiThieu;
ALTER TABLE NHANVIEN CHECK CONSTRAINT CK_NV_LuongToiThieu;
ALTER TABLE HOADON DISABLE TRIGGER trg_HOADON_NgayHD;
ALTER TABLE HOADON ENABLE TRIGGER trg_HOADON_NgayHD;

-- (d) xóa ràng buộc, trigger, view
ALTER TABLE NHANVIEN DROP CONSTRAINT CK_NV_LuongToiThieu;
DROP TRIGGER trg_v_MonCaPhe_Insert;
DROP VIEW v_MonCaPhe;

-- (e) TRUNCATE xóa toàn bộ dữ liệu (nhanh, không kích hoạt trigger), DROP xóa luôn bảng
TRUNCATE TABLE MON_BK;
DROP TABLE MON_BK, MON_BANH;

-- (f) Xóa cả CSDL (bỏ comment nếu muốn; phải đứng ở CSDL khác):
-- USE master;
-- DROP DATABASE QLCF;
PRINT N'Hoàn tất câu 6.7';
GO
