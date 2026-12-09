-- Lược đồ "Quản lý thẻ tài khoản" (BT3 mục I – trích đề cuối kỳ HK1 2017-2018) + dữ liệu mẫu tự tạo có ca biên.
-- Dữ liệu thỏa các RBTV trong kho: khách ≥ 14 tuổi khi mở tài khoản; NgayGD ≥ NgayMo;
-- tài khoản 'chưa kích hoạt' không có giao dịch; số tiền rút ≤ số dư.
-- Ca biên: TK09 mở 02/01/2017 (không phải 01/01); GD04 lúc 00:00 ngày 02/01/2017; TK11 tháng 11 số dư lớn nhất (không phải tháng 12);
--   GD05 tháng 11 số tiền lớn nhất; tháng 12/2017 có 2 giao dịch hòa 50 triệu và 2 tài khoản hòa 80 triệu;
--   KH03, KH05 hòa 2 tài khoản 'chưa kích hoạt'; năm 2016 loại L01, L02 hòa 2 tài khoản; KH07 chưa mở tài khoản nào.
-- Dữ liệu mẫu để tự chạy lời giải SQL trên web (lời giải tham khảo, tự soạn, đã chạy thử trên SQL Server 2025).
-- Cách dùng: mở file trong SSMS, bấm Execute (F5). File tự tạo CSDL LT_THETK.
-- Nếu máy đã có CSDL LT_THETK thì xóa trước: USE master; DROP DATABASE LT_THETK;
CREATE DATABASE LT_THETK;
GO
USE LT_THETK;
GO
SET NOCOUNT ON;
CREATE TABLE KhachHang (MaKH CHAR(4) PRIMARY KEY, HoTen NVARCHAR(40), NgaySinh DATE, DiaChi NVARCHAR(60), SoDT VARCHAR(11), CMND VARCHAR(12));
CREATE TABLE LoaiTaiKhoan (MaLTK CHAR(3) PRIMARY KEY, TenLTK NVARCHAR(30), MoTa NVARCHAR(60));
CREATE TABLE TaiKhoan (SoTK VARCHAR(10) PRIMARY KEY, MaKH CHAR(4) REFERENCES KhachHang(MaKH), MaLTK CHAR(3) REFERENCES LoaiTaiKhoan(MaLTK),
  NgayMo DATE, SoDu BIGINT, LaiSuat DECIMAL(4,2), TrangThai NVARCHAR(20));
CREATE TABLE LoaiGiaoDich (MaLGD CHAR(3) PRIMARY KEY, TenLGD NVARCHAR(30), MoTa NVARCHAR(60));
CREATE TABLE GiaoDich (MaGD CHAR(4) PRIMARY KEY, SoTK VARCHAR(10) REFERENCES TaiKhoan(SoTK), MaLGD CHAR(3) REFERENCES LoaiGiaoDich(MaLGD),
  NgayGD SMALLDATETIME, SoTien BIGINT, NoiDung NVARCHAR(60));

INSERT INTO KhachHang VALUES
 ('KH01', N'Nguyễn Văn An',  '1980-02-10', N'Thủ Đức, TP.HCM',    '0903000001', '079080000001'),
 ('KH02', N'Trần Thị Bình',  '1992-05-05', N'Quận 9, TP.HCM',     '0903000002', '079192000002'),
 ('KH03', N'Lê Văn Cường',   '1975-08-08', N'Dĩ An, Bình Dương',  '0903000003', '074075000003'),
 ('KH04', N'Phạm Thị Dung',  '1988-11-11', N'Biên Hòa, Đồng Nai', '0903000004', '075188000004'),
 ('KH05', N'Hoàng Văn Em',   '2000-01-20', N'Quận 7, TP.HCM',     '0903000005', '079200000005'),
 ('KH06', N'Võ Thị Giang',   '1995-03-03', N'Quận 2, TP.HCM',     '0903000006', '079195000006'),
 ('KH07', N'Đỗ Minh Hải',    '2001-07-07', N'Long An',            '0903000007', '080201000007');

INSERT INTO LoaiTaiKhoan VALUES
 ('L01', N'Tiết kiệm',  N'Gửi có kỳ hạn hoặc không kỳ hạn'),
 ('L02', N'Thanh toán', N'Tài khoản dùng để chuyển khoản, thanh toán'),
 ('L03', N'Vay',        N'Tài khoản vay vốn');

INSERT INTO TaiKhoan VALUES
 ('TK01', 'KH01', 'L01', '2017-01-01',  50000000, 5.50, N'hoạt động'),
 ('TK02', 'KH01', 'L02', '2016-03-15',  20000000, 0.50, N'hoạt động'),
 ('TK03', 'KH01', 'L03', '2016-06-01', 100000000, 9.00, N'hoạt động'),
 ('TK04', 'KH02', 'L01', '2017-01-01',  10000000, 5.00, N'hoạt động'),      -- lãi suất đúng 5
 ('TK05', 'KH02', 'L02', '2016-09-09',   5000000, 0.50, N'hoạt động'),
 ('TK06', 'KH03', 'L01', '2016-12-31',  30000000, 6.00, N'chưa kích hoạt'),
 ('TK07', 'KH03', 'L01', '2017-12-05',  80000000, 6.50, N'chưa kích hoạt'),
 ('TK08', 'KH04', 'L02', '2017-12-20',  80000000, 0.50, N'hoạt động'),
 ('TK09', 'KH04', 'L03', '2017-01-02', 200000000, 8.50, N'hoạt động'),
 ('TK10', 'KH05', 'L02', '2017-12-10',   1000000, 0.50, N'chưa kích hoạt'),
 ('TK11', 'KH05', 'L01', '2017-11-30', 300000000, 6.00, N'chưa kích hoạt'),
 ('TK12', 'KH06', 'L03', '2017-03-03',         0, 9.50, N'khóa'),
 ('TK13', 'KH06', 'L02', '2017-01-01',  15000000, 0.50, N'hoạt động'),
 ('TK14', 'KH06', 'L01', '2016-07-07',  40000000, 4.50, N'hoạt động');

INSERT INTO LoaiGiaoDich VALUES
 ('G01', N'Gửi tiền',           N'Nộp tiền vào tài khoản'),
 ('G02', N'Rút tiền',           N'Rút tiền mặt'),
 ('G03', N'Thanh toán hóa đơn', N'Điện, nước, học phí...');

INSERT INTO GiaoDich VALUES
 ('GD01', 'TK01', 'G01', '2017-01-01 09:30', 20000000, N'Gửi tiết kiệm'),
 ('GD02', 'TK02', 'G03', '2017-01-01 14:00',  2000000, N'Tiền điện'),
 ('GD03', 'TK05', 'G02', '2017-01-01 08:00',  3000000, N'Rút ATM'),
 ('GD04', 'TK02', 'G01', '2017-01-02 00:00',  5000000, N'Nộp tiền'),
 ('GD05', 'TK09', 'G01', '2017-11-15 10:00', 90000000, N'Nộp tiền'),
 ('GD06', 'TK01', 'G01', '2017-12-05 09:00', 50000000, N'Gửi thêm'),
 ('GD07', 'TK08', 'G03', '2017-12-25 15:00', 50000000, N'Thanh toán học phí'),
 ('GD08', 'TK02', 'G02', '2017-12-10 18:00',  5000000, N'Rút ATM'),
 ('GD09', 'TK13', 'G01', '2017-02-02 10:00', 10000000, N'Nộp tiền'),
 ('GD10', 'TK13', 'G02', '2017-06-06 11:00',  4000000, N'Rút ATM'),
 ('GD11', 'TK05', 'G01', '2016-10-10 09:00',  1000000, N'Nộp tiền'),
 ('GD12', 'TK12', 'G03', '2017-04-04 09:00',  1000000, N'Tiền nước'),
 ('GD13', 'TK02', 'G03', '2016-04-01 09:00',   500000, N'Tiền internet'),
 ('GD14', 'TK13', 'G03', '2017-08-08 09:00',   300000, N'Tiền điện thoại'),
 ('GD15', 'TK05', 'G02', '2016-12-20 09:00',  1000000, N'Rút ATM'),
 ('GD16', 'TK08', 'G01', '2017-12-21 09:00', 30000000, N'Nộp tiền');
