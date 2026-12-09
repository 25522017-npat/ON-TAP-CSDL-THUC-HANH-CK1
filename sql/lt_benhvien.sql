-- Lược đồ "Quản lý hồ sơ bệnh án điện tử công dân" (đề LT 2020-2021) + dữ liệu mẫu có ca biên.
-- Dữ liệu thỏa RBTV câu 1.1: SLPT = số phẫu thuật qua các lần khám.
-- Dữ liệu mẫu để tự chạy lời giải SQL trên web (lời giải tham khảo, tự soạn, đã chạy thử trên SQL Server 2025).
-- Cách dùng: mở file trong SSMS, bấm Execute (F5). File tự tạo CSDL LT_BENHVIEN.
-- Nếu máy đã có CSDL LT_BENHVIEN thì xóa trước: USE master; DROP DATABASE LT_BENHVIEN;
CREATE DATABASE LT_BENHVIEN;
GO
USE LT_BENHVIEN;
GO
SET NOCOUNT ON;
CREATE TABLE BENHNHAN (MABN CHAR(4) PRIMARY KEY, HOTEN NVARCHAR(40), NGSINH DATE, CMND VARCHAR(12), DIACHI NVARCHAR(60), DOITUONG NVARCHAR(20), SLPT INT);
CREATE TABLE KHAMBENH (MAKB CHAR(4) PRIMARY KEY, MABN CHAR(4) REFERENCES BENHNHAN(MABN), BENH NVARCHAR(30), BENHKT NVARCHAR(30),
  BATDAU DATETIME, KETTHUC DATETIME, KETLUAN NVARCHAR(50), TAIKHAM DATE);
CREATE TABLE PHAUTHUAT (MAPT CHAR(4) PRIMARY KEY, MAKB CHAR(4) REFERENCES KHAMBENH(MAKB), BOPHANPT NVARCHAR(30), LOAIPT NVARCHAR(20), KETQUA NVARCHAR(30));
CREATE TABLE BACSI (MABS CHAR(4) PRIMARY KEY, HOTEN NVARCHAR(40), NAMSINH INT, CHUYENMON NVARCHAR(30), KHOA NVARCHAR(30), BENHVIEN NVARCHAR(40));
CREATE TABLE PHUTRACH (MABS CHAR(4) REFERENCES BACSI(MABS), MAKB CHAR(4) REFERENCES KHAMBENH(MAKB), BATDAUPT DATETIME, KETTHUCPT DATETIME,
  PRIMARY KEY (MABS, MAKB));

INSERT INTO BENHNHAN VALUES
 ('BN01', N'Nguyễn Văn A', '1990-05-01', '079090000001', N'Đồng Nai',   N'Dịch vụ', 2),
 ('BN02', N'Trần Thị B',   '2021-03-10', '079221000002', N'TP.HCM',     N'BHYT',    1),
 ('BN03', N'Lê Văn C',     '2022-07-20', '075222000003', N'Đồng Nai',   N'BHYT',    0),
 ('BN04', N'Phạm Thị D',   '1985-01-15', '074185000004', N'Bình Dương', N'Dịch vụ', 0),
 ('BN05', N'Hoàng Văn E',  '2020-12-01', '079220000005', N'TP.HCM',     N'BHYT',    1),  -- sinh đúng năm 2020: không "sau 2020"
 ('BN06', N'Võ Thị F',     '1970-02-02', '080170000006', N'Long An',    NULL,       0);  -- đối tượng NULL

INSERT INTO KHAMBENH VALUES
 ('KB01', 'BN01', N'Tim mạch',  N'Suy thận', '2020-03-01 08:00', '2020-03-01 09:00', N'Chỉ định phẫu thuật', '2021-03-01'),
 ('KB02', 'BN01', N'Viêm phổi', NULL,        '2020-06-01 08:00', '2020-06-01 09:00', N'Theo dõi',            '2021-06-01'),
 ('KB03', 'BN02', N'Tim mạch',  NULL,        '2021-05-01 08:00', '2021-05-01 10:00', N'Chỉ định phẫu thuật', NULL),
 ('KB04', 'BN03', N'Suy thận',  NULL,        '2022-08-01 08:00', '2022-08-01 09:00', N'Điều trị nội khoa',   '2023-01-01'),
 ('KB05', 'BN05', N'Tim mạch',  NULL,        '2020-12-20 08:00', '2020-12-20 09:30', N'Chỉ định phẫu thuật', '2021-02-01'),
 ('KB06', 'BN04', N'Viêm phổi', N'Suy thận', '2020-09-10 08:00', '2020-09-10 09:00', N'Điều trị nội khoa',   '2021-09-10'),
 ('KB07', 'BN04', N'Tim mạch',  NULL,        '2019-11-11 08:00', '2019-11-11 09:00', N'Theo dõi',            '2021-01-05'),
 ('KB08', 'BN01', N'Tim mạch',  NULL,        '2021-01-15 08:00', '2021-01-15 09:00', N'Theo dõi',            '2022-01-15'),
 ('KB09', 'BN06', N'Viêm phổi', NULL,        '2020-04-04 08:00', '2020-04-04 09:00', N'Điều trị nội khoa',   '2021-04-04'),
 ('KB10', 'BN02', N'Viêm phổi', NULL,        '2021-07-07 08:00', '2021-07-07 09:00', N'Điều trị nội khoa',   '2022-07-07'),
 ('KB11', 'BN04', N'Suy thận',  NULL,        '2020-10-10 08:00', '2020-10-10 09:00', N'Theo dõi',            NULL);
-- BN01 và BN04 cùng có 3 lần khám: hòa nhau ở câu "nhiều nhất".

INSERT INTO PHAUTHUAT VALUES
 ('PT01', 'KB01', N'Tim',  N'Đặc biệt', N'Thành công'),
 ('PT02', 'KB01', N'Phổi', N'Loại 1',   N'Thành công'),
 ('PT03', 'KB03', N'Phổi', N'Loại 1',   N'Thành công'),
 ('PT04', 'KB05', N'Tim',  N'Loại 2',   N'Đang theo dõi');

INSERT INTO BACSI VALUES
 ('BS01', N'Trần Minh Tâm', 1975, N'Tim mạch',          N'Nội',     N'Chợ Rẫy'),
 ('BS02', N'Ngô Thị Lan',   1980, N'Tai-Mũi-Họng',      N'Ngoại',   N'Chợ Rẫy'),
 ('BS03', N'Lý Văn Hùng',   1978, N'Tai-Mũi-Họng',      N'Ngoại',   N'Nhân dân 115'),
 ('BS04', N'Đặng Quốc Bảo', 1982, N'Hồi sức - Cấp cứu', N'Cấp cứu', N'Chợ Rẫy'),
 ('BS05', N'Phan Thu Hà',   1985, N'Hồi sức - Cấp cứu', N'Cấp cứu', N'Nhân dân 115'),
 ('BS06', N'Bùi Văn Khoa',  1990, N'Tim mạch',          N'Nội',     N'Thống Nhất'),
 ('BS07', N'Mai Anh Thư',   1988, N'Tai-Mũi-Họng',      N'Ngoại',   N'Thống Nhất');  -- chưa phụ trách lần nào

INSERT INTO PHUTRACH VALUES
 ('BS01', 'KB01', '2020-03-01 08:00', '2020-03-01 09:00'),
 ('BS01', 'KB03', '2021-05-01 08:00', '2021-05-01 10:00'),
 ('BS01', 'KB06', '2020-09-10 08:00', '2020-09-10 09:00'),
 ('BS01', 'KB07', '2019-11-11 08:00', '2019-11-11 09:00'),
 ('BS02', 'KB09', '2020-04-04 08:00', '2020-04-04 09:00'),
 ('BS03', 'KB10', '2021-07-07 08:00', '2021-07-07 09:00'),
 ('BS04', 'KB01', '2020-03-01 08:00', '2020-03-01 09:00'),
 ('BS04', 'KB02', '2020-06-01 08:00', '2020-06-01 09:00'),
 ('BS04', 'KB03', '2021-05-01 08:00', '2021-05-01 10:00'),
 ('BS04', 'KB08', '2021-01-15 08:00', '2021-01-15 09:00'),
 ('BS05', 'KB01', '2020-03-01 08:00', '2020-03-01 09:00'),
 ('BS05', 'KB02', '2020-06-01 08:00', '2020-06-01 09:00'),
 ('BS06', 'KB05', '2020-12-20 08:00', '2020-12-20 09:30'),
 ('BS06', 'KB08', '2021-01-15 08:00', '2021-01-15 09:00'),
 ('BS06', 'KB11', '2020-10-10 08:00', '2020-10-10 09:00');
-- BS01 và BS04 cùng phụ trách 4 lần: hòa nhau ở câu "nhiều nhất".
