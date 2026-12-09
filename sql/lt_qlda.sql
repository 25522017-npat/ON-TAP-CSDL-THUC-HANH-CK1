-- Lược đồ "quản lý đề án công ty" và dữ liệu đúng như slide Ch4 trang 35–36 (dùng cho ví dụ SQL trên ly-thuyet.html).
-- Dữ liệu slide có sẵn ca biên: 005 không tham gia đề án nào; 002 tham gia đủ 4 đề án; 003, 006 và 008 cùng ít đề án nhất (hòa 1 đề án).
-- Dữ liệu mẫu để tự chạy lời giải SQL trên web (lời giải tham khảo, tự soạn, đã chạy thử trên SQL Server 2025).
-- Cách dùng: mở file trong SSMS, bấm Execute (F5). File tự tạo CSDL LT_QLDA.
-- Nếu máy đã có CSDL LT_QLDA thì xóa trước: USE master; DROP DATABASE LT_QLDA;
CREATE DATABASE LT_QLDA;
GO
USE LT_QLDA;
GO
SET NOCOUNT ON;
CREATE TABLE PHONGBAN (MaPH CHAR(2) PRIMARY KEY, TenPH VARCHAR(20), TRPH CHAR(3));
CREATE TABLE NHANVIEN (MaNV CHAR(3) PRIMARY KEY, HoTen VARCHAR(30), Phai VARCHAR(3), Luong INT, NTNS DATE,
  Ma_NQL CHAR(3) REFERENCES NHANVIEN(MaNV), MaPH CHAR(2) REFERENCES PHONGBAN(MaPH));
CREATE TABLE DEAN (MaDA CHAR(5) PRIMARY KEY, TenDA VARCHAR(20), Phong CHAR(2) REFERENCES PHONGBAN(MaPH), NamThucHien INT);
CREATE TABLE PHANCONG (MaNV CHAR(3) REFERENCES NHANVIEN(MaNV), MaDA CHAR(5) REFERENCES DEAN(MaDA), ThoiGian DECIMAL(4,1),
  PRIMARY KEY (MaNV, MaDA));
INSERT INTO PHONGBAN VALUES ('QL', 'Quan Ly', '001'), ('DH', 'Dieu Hanh', '003'), ('NC', 'Nghien Cuu', '002');
INSERT INTO NHANVIEN VALUES
 ('001', 'Vuong Ngoc Quyen',  'Nu',  3000000, '19571022', NULL,  'QL'),
 ('002', 'Nguyen Thanh Tung', 'Nam', 2500000, '19550109', '001', 'NC'),
 ('003', 'Le Thi Nhan',       'Nu',  2500000, '19601218', '001', 'DH'),
 ('004', 'Dinh Ba Tien',      'Nam', 2200000, '19680109', '002', 'NC'),
 ('005', 'Bui Thuy Vu',       'Nam', 2200000, '19720719', '003', 'DH'),
 ('006', 'Nguyen Manh Hung',  'Nam', 2000000, '19730915', '002', 'NC'),
 ('007', 'Tran Thanh Tam',    'Nu',  2200000, '19750731', '002', 'NC'),
 ('008', 'Tran Hong Minh',    'Nu',  1800000, '19760704', '004', 'NC');
INSERT INTO DEAN VALUES ('TH001', 'Tin hoc hoa 1', 'NC', 2002), ('TH002', 'Tin hoc hoa 2', 'NC', 2003),
 ('DT001', 'Dao tao 1', 'DH', 2004), ('DT002', 'Dao tao 2', 'DH', 2004);
INSERT INTO PHANCONG VALUES ('001','TH001',30.0), ('001','TH002',12.5), ('002','TH001',10.0), ('002','TH002',10.0),
 ('002','DT001',10.0), ('002','DT002',10.0), ('003','TH001',37.5), ('004','DT001',22.5), ('004','DT002',10.0),
 ('006','DT001',30.5), ('007','TH001',20.0), ('007','TH002',10.0), ('008','DT002',12.5);
