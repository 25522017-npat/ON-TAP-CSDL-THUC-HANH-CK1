-- Lược đồ "QUẢN LÝ NGHIÊN CỨU KHOA HỌC của UIT" (đề LT 2023-2024) + dữ liệu mẫu có ca biên.
-- Dữ liệu thỏa cả 2 RBTV câu 1.1 (đề tài A/B/C đã nghiệm thu có ≥ 2 bài báo; đề tài D* > 100 triệu có ≥ 5 người).
-- Dữ liệu mẫu để tự chạy lời giải SQL trên web (lời giải tham khảo, tự soạn, đã chạy thử trên SQL Server 2025).
-- Cách dùng: mở file trong SSMS, bấm Execute (F5). File tự tạo CSDL LT_NCKH.
-- Nếu máy đã có CSDL LT_NCKH thì xóa trước: USE master; DROP DATABASE LT_NCKH;
CREATE DATABASE LT_NCKH;
GO
USE LT_NCKH;
GO
SET NOCOUNT ON;
CREATE TABLE PHONG (MaPhong CHAR(3) PRIMARY KEY, TenPhong NVARCHAR(40), NhiemVu NVARCHAR(30), MaTrP CHAR(4));
CREATE TABLE NHANVIEN (MaNV CHAR(4) PRIMARY KEY, HoTen NVARCHAR(40), DiaChi NVARCHAR(60), Email VARCHAR(40), GioiTinh NVARCHAR(3),
  SoDT VARCHAR(11), DanToc NVARCHAR(20), MaPhong CHAR(3) REFERENCES PHONG(MaPhong));
CREATE TABLE DETAI (MaDT CHAR(4) PRIMARY KEY, TenDT NVARCHAR(60), TomTat NVARCHAR(100), LoaiDT VARCHAR(2), KinhPhi BIGINT,
  NgayBD DATE, NgayKT DATE, NghiemThu BIT DEFAULT 0);
CREATE TABLE THAMGIADT (MaNV CHAR(4) REFERENCES NHANVIEN(MaNV), MaDT CHAR(4) REFERENCES DETAI(MaDT), VaiTroDT NVARCHAR(20),
  DongGopDT DECIMAL(5,2), PRIMARY KEY (MaNV, MaDT));
CREATE TABLE BAIBAOKH (MaBB CHAR(4) PRIMARY KEY, TenBB NVARCHAR(80), NhaXB NVARCHAR(40), NgayCN DATE, NgayCB DATE, Hang VARCHAR(2),
  LoaiBB NVARCHAR(30), MaDT CHAR(4) REFERENCES DETAI(MaDT));
CREATE TABLE CONGBOBB (MaNV CHAR(4) REFERENCES NHANVIEN(MaNV), MaBB CHAR(4) REFERENCES BAIBAOKH(MaBB), VaiTroBB NVARCHAR(20),
  DongGopBB DECIMAL(5,2), PRIMARY KEY (MaNV, MaBB));

INSERT INTO PHONG VALUES
 ('P01', N'Phòng Khoa học Công nghệ', N'Nghiên cứu', 'NV01'),
 ('P02', N'Phòng Đào tạo Đại học',    N'Đào tạo',    'NV05'),
 ('P03', N'Phòng Thí nghiệm HTTT',    N'Nghiên cứu', 'NV08');

INSERT INTO NHANVIEN VALUES
 ('NV01', N'Nguyễn Văn An',   N'Thủ Đức', 'an@uit.edu.vn',    N'Nam', '0901000001', N'Kinh',  'P01'),
 ('NV02', N'Trần Thị Bích',   N'Quận 9',  'bich@uit.edu.vn',  N'Nữ',  '0901000002', N'Kinh',  'P01'),
 ('NV03', N'Lê Hoàng Cường',  N'Dĩ An',   'cuong@uit.edu.vn', N'Nam', '0901000003', N'Tày',   'P01'),
 ('NV04', N'Phạm Thu Dung',   N'Thủ Đức', 'dung@uit.edu.vn',  N'Nữ',  '0901000004', N'Kinh',  'P01'),  -- chưa công bố bài nào
 ('NV05', N'Hồ Minh Đức',     N'Quận 3',  'duc@uit.edu.vn',   N'Nam', '0901000005', N'Kinh',  'P02'),
 ('NV06', N'Vũ Thị Hạnh',     N'Quận 7',  'hanh@uit.edu.vn',  N'Nữ',  '0901000006', N'Kinh',  'P02'),
 ('NV07', N'Đinh Quang Huy',  N'Biên Hòa','huy@uit.edu.vn',   N'Nam', '0901000007', N'Mường', 'P02'),
 ('NV08', N'Đặng Thị Kim',    N'Thủ Đức', 'kim@uit.edu.vn',   N'Nữ',  '0901000008', N'Kinh',  'P03'),
 ('NV09', N'Bùi Văn Long',    N'Quận 2',  'long@uit.edu.vn',  N'Nam', '0901000009', N'Kinh',  'P03'),
 ('NV10', N'Lý Thị Mai',      N'Quận 9',  'mai@uit.edu.vn',   N'Nữ',  '0901000010', N'Hoa',   'P03');
ALTER TABLE PHONG ADD CONSTRAINT FK_PHONG_TRP FOREIGN KEY (MaTrP) REFERENCES NHANVIEN(MaNV);

INSERT INTO DETAI VALUES
 ('DT01', N'Tối ưu truy vấn CSDL phân tán', N'Tối ưu hóa truy vấn', 'A',  500000000, '2023-01-15', '2024-01-15', 1),
 ('DT02', N'Học sâu cho chẩn đoán y tế',    N'Ứng dụng học sâu',    'B',  300000000, '2022-06-01', '2023-06-01', 1),
 ('DT03', N'Hệ thống IoT giám sát lớp học', N'IoT',                 'D1', 150000000, '2023-03-01', '2023-12-31', 0),
 ('DT04', N'Chatbot tư vấn tuyển sinh',     N'Chatbot',             'D2',  80000000, '2023-09-01', '2024-03-01', 0),
 ('DT05', N'Phân tích dữ liệu lớn',         N'Big data',            'C',  200000000, '2021-02-01', '2022-02-01', 1);

INSERT INTO THAMGIADT VALUES
 ('NV01', 'DT01', N'chủ nhiệm', 40), ('NV02', 'DT01', N'thành viên', 30), ('NV08', 'DT01', N'thành viên', 30),
 ('NV05', 'DT02', N'chủ nhiệm', 50), ('NV06', 'DT02', N'thư ký', 20),     ('NV01', 'DT02', N'thành viên', 30),
 ('NV02', 'DT03', N'chủ nhiệm', 30), ('NV03', 'DT03', N'thành viên', 20), ('NV04', 'DT03', N'thành viên', 20),
 ('NV07', 'DT03', N'thành viên', 15), ('NV09', 'DT03', N'thành viên', 15),
 ('NV08', 'DT04', N'chủ nhiệm', 60), ('NV10', 'DT04', N'thành viên', 40),
 ('NV01', 'DT05', N'chủ nhiệm', 50), ('NV09', 'DT05', N'thành viên', 50);

INSERT INTO BAIBAOKH VALUES
 ('BB01', N'Distributed query optimization', N'Springer', '2023-03-01', '2023-05-01', 'A',  N'tạp chí quốc tế',     'DT01'),
 ('BB02', N'Cost model for joins',           N'Elsevier', '2023-06-01', '2023-08-01', 'B',  N'tạp chí quốc tế',     'DT01'),
 ('BB03', N'Adaptive indexing',              N'IEEE',     '2023-08-01', '2023-10-10', 'A*', N'hội nghị quốc tế',    'DT01'),
 ('BB04', N'CNN for X-ray',                  N'IEEE',     '2022-10-01', '2022-12-01', 'B',  N'hội nghị quốc tế',    'DT02'),
 ('BB05', N'Transfer learning in medicine',  N'ACM',      '2022-12-15', '2023-02-02', 'C',  N'hội nghị quốc tế',    'DT02'),
 ('BB06', N'Học sâu trong y tế Việt Nam',    N'ĐHQG',     '2023-02-01', '2023-04-04', 'C',  N'tạp chí trong nước',  'DT02'),
 ('BB07', N'Big data pipelines',             N'Springer', '2021-10-01', '2021-12-12', 'A',  N'tạp chí quốc tế',     'DT05'),
 ('BB08', N'Phân tích log hệ thống',         N'FAIR',     '2021-12-01', '2022-01-20', 'C',  N'hội nghị trong nước', 'DT05'),
 ('BB09', N'IoT trong lớp học',              N'FAIR',     '2023-11-01', '2024-01-05', 'C',  N'hội nghị trong nước', 'DT03');

INSERT INTO CONGBOBB VALUES
 ('NV01', 'BB01', N'tác giả chính', 50),   ('NV01', 'BB02', N'tác giả liên hệ', 30),
 ('NV08', 'BB01', N'đồng tác giả', 20),    ('NV08', 'BB02', N'tác giả chính', 50),
 ('NV02', 'BB01', N'đồng tác giả', 30),    ('NV02', 'BB03', N'đồng tác giả', 40),   -- NV02: chưa từng là tác giả chính
 ('NV03', 'BB03', N'tác giả chính', 60),
 ('NV05', 'BB04', N'tác giả chính', 60),   ('NV05', 'BB05', N'đồng tác giả', 40),
 ('NV06', 'BB04', N'đồng tác giả', 40),    ('NV06', 'BB06', N'tác giả liên hệ', 50),
 ('NV09', 'BB07', N'tác giả chính', 70),   ('NV01', 'BB07', N'đồng tác giả', 30),
 ('NV10', 'BB08', N'tác giả chính', 100),
 ('NV07', 'BB09', N'tác giả liên hệ', 100);
