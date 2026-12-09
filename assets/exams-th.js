/* Đề thực hành cuối kỳ các năm (Khoa HTTT – UIT): lược đồ SCHEMAS_TH, 11 mã đề EXAMS_TH, gợi ý chia điểm BAREM_TH.
   Đề chép nguyên văn từ: CSDL_TH 2024-2025 HK1 (6 mã đề), CSDL_TH 2023-2024 HK1 Đề 2, Bài thực hành số 10 (4 đề mẫu).
   Lời giải đã chạy thật trên SQL Server 2025 với dữ liệu mẫu tự tạo (build/tools/build_th.mjs + verify_sql.py). */
(function (root) {
  'use strict';

  // "MaPT | char(5) | Mã phòng trọ" mỗi dòng một thuộc tính
  const A = s => s.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
  const R = (ten, mo, pk, attrs, fk) => ({ ten, mo, pk, attrs: A(attrs), fk: fk || {} });

  const QLPT_RELS = withLoai => [
    R('PHONGTRO', 'Lưu trữ thông tin Phòng trọ', ['MaPT'], `
MaPT | char(5) | Mã phòng trọ
TenPT | nvarchar(50) | Tên phòng trọ
DienTich | float | Diện tích phòng trọ (m²)` + (withLoai ? `
LoaiPT | nvarchar(15) | Loại phòng trọ (Kiot, có gác xép, không gác xép)` : '') + `
GiaPT | money | Giá thuê phòng trọ (VNĐ)
TinhTrangPT | nvarchar(20) | Tình trạng phòng trọ (Trống, Đã cho thuê)`),
    R('CUDAN', 'Lưu trữ thông tin Cư dân', ['MaCD'], `
MaCD | char(5) | Mã cư dân
HoTen | nvarchar(50) | Họ tên cư dân
CCCD | nvarchar(12) | Số căn cước công dân
DiaChi | nvarchar(100) | Địa chỉ thường trú của cư dân
SoDT | varchar(15) | Số điện thoại liên lạc
NgayThue | smalldatetime | Ngày bắt đầu thuê phòng
TrangThaiCD | nvarchar(15) | Trạng thái cư dân (Đang ở, Đã rời đi)`),
    R('HOPDONG', 'Lưu trữ thông tin Hợp đồng thuê phòng trọ', ['MaHD'], `
MaHD | char(5) | Mã hợp đồng
MaCD | char(5) | Mã cư dân đại diện ký hợp đồng
MaPT | char(5) | Mã phòng trọ
NgayKy | smalldatetime | Ngày ký hợp đồng
NgayHetHan | smalldatetime | Ngày hết hạn hợp đồng
TrangThaiHD | nvarchar(20) | Trạng thái hợp đồng (Đang thuê, Đã hết hạn, Đã hủy)`, { MaCD: 'CUDAN', MaPT: 'PHONGTRO' }),
    R('DICHVU', 'Lưu trữ thông tin Dịch vụ', ['MaDV'], `
MaDV | char(5) | Mã dịch vụ
TenDV | nvarchar(50) | Tên dịch vụ (Điện, Nước, Internet,...)
DonGia | money | Đơn giá dịch vụ (VNĐ)`),
    R('PHIEUTINHTIEN', 'Lưu trữ thông tin Phiếu tính tiền thuê phòng và các dịch vụ đã sử dụng', ['MaPTT'], `
MaPTT | char(5) | Mã phiếu tính tiền
MaHD | char(5) | Mã hợp đồng
SoTienDichVu | money | Số tiền của các dịch vụ đã sử dụng (VNĐ)
SoTienThuePT | money | Số tiền thuê phòng (VNĐ)
TongTienTT | money | Tổng tiền thanh toán = Số tiền của các dịch vụ đã sử dụng + số tiền thuê phòng
NgayTinhTien | smalldatetime | Ngày tính tiền
TinhTrangTT | nvarchar(20) | Tình trạng thanh toán (Chưa thanh toán, Đã thanh toán)
PhuongThucTT | nvarchar(20) | Phương thức thanh toán (Chuyển khoản, Tiền mặt)`, { MaHD: 'HOPDONG' }),
    R('CHITIETTTDV', 'Lưu trữ thông tin chi tiết các dịch vụ đã sử dụng trong phiếu tính tiền', ['MaPTT', 'MADV'], `
MaPTT | char(5) | Mã phiếu tính tiền
MADV | char(5) | Mã dịch vụ đã sử dụng
ChiSoDV | float | Chỉ số dịch vụ đã sử dụng
ThanhTien | money | Số tiền của dịch vụ đã sử dụng`, { MaPTT: 'PHIEUTINHTIEN', MADV: 'DICHVU' }),
  ];

  const SCHEMAS_TH = {
    qlpt: { ten: 'Quản lý cho thuê phòng trọ', db: 'QLPT', rels: QLPT_RELS(false) },
    qlpt2: { ten: 'Quản lý cho thuê phòng trọ', db: 'QLPT', rels: QLPT_RELS(true) },
    qlkb: {
      ten: 'Quản lý khám bệnh', db: 'QLKB', rels: [
        R('BENHNHAN', 'Lưu trữ thông tin Bệnh nhân', ['MaBN'], `
MaBN | char(5) | Mã bệnh nhân
HoTenBN | nvarchar(50) | Họ tên bệnh nhân
NgaySinh | smalldatetime | Ngày tháng năm sinh
CCCD | nvachar(12) | Số căn cước công dân
SoBHYT | nvarchar(15) | Số bảo hiểm y tế
BHYTChiTra | float | Tỉ lệ chi phí do BHYT chi trả
DiaChi | nvarchar(100) | Địa chỉ cư trú của bệnh nhân`),
        R('BACSI', 'Lưu trữ thông tin Bác sĩ', ['MaBS'], `
MaBS | char(5) | Mã bác sĩ
HoTenBS | nvarchar(50) | Họ tên bác sĩ
NgayBDLV | smalldatetime | Ngày bắt đầu làm việc
ChuyenKhoa | nvarchar(50) | Chuyên khoa công tác`),
        R('KHAMBENH', 'Lưu trữ thông tin Khám bệnh của bệnh nhân', ['MaKB'], `
MaKB | char(5) | Mã khám bệnh
MaBN | char(5) | Mã bệnh nhân
MaBS | char(5) | Mã bác sĩ
NgayKham | smalldatetime | Ngày khám bệnh
TrieuChung | nvarchar(255) | Triệu chứng của bệnh nhân
KetLuan | nvarchar(255) | Kết luận của bác sĩ
TaiKham | int | Thời gian tái khám (ngày)`, { MaBN: 'BENHNHAN', MaBS: 'BACSI' }),
        R('THUOC', 'Lưu trữ thông tin Thuốc', ['MaThuoc'], `
MaThuoc | char(5) | Mã thuốc
TenThuoc | nvarchar(50) | Tên thuốc
LoaiThuoc | nvarchar(50) | LoaiThuoc
DVT | nvarchar(20) | Đơn vị tính (viên, hộp, lọ)
DonGia | money | Đơn giá của thuốc (VNĐ)`),
        R('DONTHUOC', 'Lưu trữ thông tin Đơn thuốc của mỗi lần khám bệnh của bệnh nhân', ['MaDT'], `
MaDT | char(5) | Mã đơn thuốc
MaKB | char(5) | Mã khám bệnh
TriGiaDT | money | Trị giá đơn thuốc (trước BHYT)
BHYTChiTra | float | Tỉ lệ chi phí do BHYT chi trả
NgayCapThuoc | smalldatetime | Ngày cấp phát thuốc
TongTienTT | money | Tổng tiền bệnh nhân thanh toán (sau BHYT)
TinhTrangDT | nvarchar(30) | Tình trạng đơn thuốc (Chưa thanh toán, Đã thanh toán)`, { MaKB: 'KHAMBENH' }),
        R('CHITIETDT', 'Lưu trữ thông tin chi tiết các thuốc được kê trong đơn thuốc', ['MaDT', 'MaThuoc'], `
MaDT | char(5) | Mã đơn thuốc
MaThuoc | char(5) | Mã thuốc
SoLuong | int | Số lượng thuốc cấp phát
ThanhTien | money | Tổng số tiền thuốc`, { MaDT: 'DONTHUOC', MaThuoc: 'THUOC' }),
      ],
    },
    t10d1: {
      ten: 'Tác giả – sách – phát hành', db: 'TH10_DE1', rels: [
        R('TACGIA', '', ['MaTG'], `
MaTG | char(5) | Mã tác giả
HoTen | varchar(20) | Họ tên
DiaChi | varchar(50) | Địa chỉ
NgSinh | smalldatetime | Ngày sinh
SoDT | varchar(15) | Số điện thoại`),
        R('SACH', '', ['MaSach'], `
MaSach | char(5) | Mã sách
TenSach | varchar(25) | Tên sách
TheLoai | varchar(25) | Thể loại`),
        R('TACGIA_SACH', '', ['MaTG', 'MaSach'], `
MaTG | char(5) | Mã tác giả
MaSach | char(5) | Tên sách`, { MaTG: 'TACGIA', MaSach: 'SACH' }),
        R('PHATHANH', '', ['MaPH'], `
MaPH | char(5) | Mã phát hành
MaSach | char(5) | Mã sách
NgayPH | smalldatetime | Ngày phát hành
SoLuong | int | Số lượng
NhaXuatBan | varchar(20) | Nhà xuất bản`, { MaSach: 'SACH' }),
      ],
    },
    t10d2: {
      ten: 'Nhân viên lái xe', db: 'TH10_DE2', rels: [
        R('NHANVIEN', '', ['MaNV'], `
MaNV | char(5) | Mã nhân viên
HoTen | varchar(20) | Họ tên
NgayVL | smalldatetime | Ngày vào làm
HSLuong | numeric(4,2) | Hệ số lương
MaPhong | char(5) | Mã phòng`, { MaPhong: 'PHONGBAN' }),
        R('PHONGBAN', '', ['MaPhong'], `
MaPhong | char(5) | Mã phòng
TenPhong | varchar(25) | Tên phòng
TruongPhong | char(5) | Trưởng phòng`, { TruongPhong: 'NHANVIEN' }),
        R('XE', '', ['MaXe'], `
MaXe | char(5) | Mã xe
LoaiXe | varchar(20) | Loại xe
SoChoNgoi | int | Số chỗ ngồi
NamSX | int | Năm sản xuất`),
        R('PHANCONG', '', ['MaPC'], `
MaPC | char(5) | Mã phân công
MaNV | char(5) | Mã nhân viên
MaXe | char(5) | Mã xe
NgayDi | smalldatetime | Ngày đi
NgayVe | smalldatetime | Ngày về
NoiDen | varchar(25) | Nơi đến`, { MaNV: 'NHANVIEN', MaXe: 'XE' }),
      ],
    },
    t10d3: {
      ten: 'Độc giả thuê sách', db: 'TH10_DE3', rels: [
        R('DOCGIA', '', ['MaDG'], `
MaDG | char(5) | Mã độc giả
HoTen | varchar(30) | Họ tên
NgaySinh | smalldatetime | Ngày sinh
DiaChi | varchar(30) | Địa chỉ
SoDT | varchar(15) | Số điện thoại`),
        R('SACH', '', ['MaSach'], `
MaSach | char(5) | Mã sách
TenSach | varchar(25) | Tên sách
TheLoai | varchar(25) | Thể loại
NhaXuatBan | varchar(30) | Nhà xuất bản`),
        R('PHIEUTHUE', '', ['MaPT'], `
MaPT | char(5) | Mã phiếu thuê
MaDG | char(5) | Mã độc giả
NgayThue | smalldatetime | Ngày thuê
NgayTra | smalldatetime | Ngày trả
SoSachThue | int | Số sách thuê`, { MaDG: 'DOCGIA' }),
        R('CHITIET_PT', '', ['MaPT', 'MaSach'], `
MaPT | char(5) | Mã phiếu thuê
MaSach | char(5) | Mã sách`, { MaPT: 'PHIEUTHUE', MaSach: 'SACH' }),
      ],
    },
    t10d4: {
      ten: 'Khách hàng thuê băng đĩa', db: 'TH10_DE4', rels: [
        R('KHACHHANG', '', ['MaKH'], `
MaKH | char(5) | Mã khách hàng
HoTen | varchar(30) | Họ tên
DiaChi | varchar(30) | Địa chỉ
SoDT | varchar(15) | Số điện thoại
LoaiKH | varchar(10) | Loại khách hàng`),
        R('BANG_DIA', '', ['MaBD'], `
MaBD | char(5) | Mã băng đĩa
TenBD | varchar(25) | Tên băng đĩa
TheLoai | varchar(25) | Thể loại`),
        R('PHIEUTHUE', '', ['MaPT'], `
MaPT | char(5) | Mã phiếu thuê
MaKH | char(5) | Mã độc giả
NgayThue | smalldatetime | Ngày thuê
NgayTra | smalldatetime | Ngày trả
Soluongthue | int | Số lượng băng đĩa thuê`, { MaKH: 'KHACHHANG' }),
        R('CHITIET_PM', '', ['MaPT', 'MaBD'], `
MaPT | char(5) | Mã phiếu thuê
MaBD | char(5) | Mã băng đĩa`, { MaPT: 'PHIEUTHUE', MaBD: 'BANG_DIA' }),
      ],
    },
    casi: {
      ten: 'QUẢN LÝ CA SĨ', db: 'QLCASI', rels: [
        R('CASI', '', ['MaCS'], `
MaCS | char(5) | Mã ca sĩ
HoTen | varchar(30) | Họ tên
NgaySinh | smalldatetime | Ngày sinh
SoDT | varchar(15) | Số điện thoại`),
        R('BAIHAT', '', ['MaBH'], `
MaBH | char(5) | Mã bài hát
TenBH | varchar(25) | Tên bài hát
NgayST | smalldatetime | Ngày sáng tác
MaTG | char(5) | Mã tác giả`, { MaTG: 'TACGIA' }),
        R('TACGIA', '', ['MaTG'], `
MaTG | char(5) | Mã tác giả
HoTen | varchar(20) | Họ tên
NgSinh | smalldatetime | Ngày sinh
SoDT | int | Số điện thoại`),
        R('LICHDIEN', '', ['NgayDien', 'MaCS', 'MaBH'], `
NgayDien | smalldatetime | Ngày diễn
MaCS | char(5) | Mã ca sĩ
MaBH | char(5) | Mã bài hát
DiaDiem | varchar(50) | Địa điểm
TenSK | varchar(20) | Tên sân khấu`, { MaCS: 'CASI', MaBH: 'BAIHAT' }),
      ],
    },
  };

  /* ---------------- Câu 1: DDL ---------------- */
  const UTF8 = db => `-- Đề cho các cột chữ kiểu varchar. Với collation mặc định, varchar không lưu được ă, ơ, ư, đ… (thành dấu ?),
-- nên file mẫu tạo CSDL với collation UTF-8 (SQL Server 2019 trở lên) để varchar lưu đúng tiếng Việt.
-- Khi đi thi chỉ cần: CREATE DATABASE ${db};
CREATE DATABASE ${db} COLLATE Vietnamese_100_CI_AS_SC_UTF8;
GO
USE ${db};
GO
`;
  const DDL = {
    qlpt: withLoai => `CREATE DATABASE QLPT;
GO
USE QLPT;
GO
CREATE TABLE PHONGTRO (
    MaPT        char(5) PRIMARY KEY,
    TenPT       nvarchar(50),
    DienTich    float,${withLoai ? `
    LoaiPT      nvarchar(15),` : ''}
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
);`,
    qlkb: `CREATE DATABASE QLKB;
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
);`,
    t10d1: UTF8('TH10_DE1') + `CREATE TABLE TACGIA (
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
);`,
    t10d2: UTF8('TH10_DE2') + `CREATE TABLE PHONGBAN (
    MaPhong     char(5) PRIMARY KEY,
    TenPhong    varchar(25),
    TruongPhong char(5)
);
CREATE TABLE NHANVIEN (
    MaNV    char(5) PRIMARY KEY,
    HoTen   varchar(20),
    NgayVL  smalldatetime,
    HSLuong numeric(4,2),
    MaPhong char(5),
    FOREIGN KEY (MaPhong) REFERENCES PHONGBAN(MaPhong)
);
-- PHONGBAN.TruongPhong tham chiếu NHANVIEN, mà NHANVIEN lại tham chiếu PHONGBAN (vòng),
-- nên tạo xong cả 2 bảng rồi mới thêm khóa ngoại này
ALTER TABLE PHONGBAN ADD CONSTRAINT FK_PHONGBAN_TruongPhong
    FOREIGN KEY (TruongPhong) REFERENCES NHANVIEN(MaNV);
CREATE TABLE XE (
    MaXe      char(5) PRIMARY KEY,
    LoaiXe    varchar(20),
    SoChoNgoi int,
    NamSX     int
);
CREATE TABLE PHANCONG (
    MaPC   char(5) PRIMARY KEY,
    MaNV   char(5),
    MaXe   char(5),
    NgayDi smalldatetime,
    NgayVe smalldatetime,
    NoiDen varchar(25),
    FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV),
    FOREIGN KEY (MaXe) REFERENCES XE(MaXe)
);`,
    t10d3: UTF8('TH10_DE3') + `CREATE TABLE DOCGIA (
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
);`,
    t10d4: UTF8('TH10_DE4') + `CREATE TABLE KHACHHANG (
    MaKH   char(5) PRIMARY KEY,
    HoTen  varchar(30),
    DiaChi varchar(30),
    SoDT   varchar(15),
    LoaiKH varchar(10)
);
CREATE TABLE BANG_DIA (
    MaBD    char(5) PRIMARY KEY,
    TenBD   varchar(25),
    TheLoai varchar(25)
);
CREATE TABLE PHIEUTHUE (
    MaPT        char(5) PRIMARY KEY,
    MaKH        char(5),
    NgayThue    smalldatetime,
    NgayTra     smalldatetime,
    Soluongthue int,
    FOREIGN KEY (MaKH) REFERENCES KHACHHANG(MaKH)
);
CREATE TABLE CHITIET_PM (
    MaPT char(5),
    MaBD char(5),
    PRIMARY KEY (MaPT, MaBD),
    FOREIGN KEY (MaPT) REFERENCES PHIEUTHUE(MaPT),
    FOREIGN KEY (MaBD) REFERENCES BANG_DIA(MaBD)
);`,
    casi: UTF8('QLCASI') + `CREATE TABLE CASI (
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
);`,
  };

  const NOTE_DDL = 'Tạo bảng cha trước rồi mới tới bảng con (bảng có khóa ngoại), nếu không lệnh REFERENCES sẽ báo lỗi vì bảng được tham chiếu chưa có. ' +
    'Khóa chính gồm nhiều cột phải khai báo ở mức bảng: PRIMARY KEY (cột1, cột2). Kiểu dữ liệu chép đúng theo bảng mô tả của đề.';
  const NOTE_DDL_VARCHAR = NOTE_DDL + ' Đề không đặt tên CSDL nên lời giải tự đặt. Các cột chữ là varchar nên lời giải viết chuỗi dạng \'...\' (không có N) cho khớp kiểu cột.';

  /* ---------------- Mẫu trigger ---------------- */
  // Thân trigger kiểm tra: IF EXISTS (vi phạm) → ROLLBACK + RAISERROR (giống đề tổng hợp QLCF)
  const CHECK_TRG = (name, table, events, cond, msg) => `CREATE TRIGGER ${name}
ON ${table}
AFTER ${events}
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (${cond})
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Lỗi: ${msg}', 16, 1);
        RETURN;
    END
END;`;
  const T = (sql, extra) => Object.assign({ sql: `BEGIN TRAN;\n${sql}\nROLLBACK;` }, extra);
  const FAIL = sql => T(sql, { fail: true });

  /* ---------------- Câu 2, 3 theo từng mã đề ---------------- */
  const P = (id, kind, dang, pts, q, sol, note, more) => Object.assign({ id, kind, dang, pts, q, sol: sol.trim(), note }, more);
  const D1 = (pts, q, sol, note) => P('1', 'ddl', 'ddl', pts, q, sol, note);

  const H2425 = {
    year: '2024-2025', time: 75,
    head: 'Đề thi thực hành · Học kỳ 1 – Năm học 2024-2025 · Thời gian làm bài: 75 phút',
    luat: 'Sinh viên không được sử dụng tài liệu – Nộp lại đề sau khi thi',
    sub: 'Sinh viên thực hiện các yêu cầu sau bằng ngôn ngữ SQL:',
    c2: 'Hiện thực các ràng buộc toàn vẹn sau:', c3: 'Hiện thực các câu truy vấn sau:',
  };
  const QLPT_Q1 = 'Tạo cơ sở dữ liệu tên “QLPT” bao gồm các quan hệ như bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.';
  const QLKB_Q1 = 'Tạo cơ sở dữ liệu tên “QLKB” bao gồm các quan hệ như bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.';

  // ---- trigger dùng chung của đề 2024-2025 ----
  const TRG_THANHTIEN = (name, ev) => CHECK_TRG(name, 'CHITIETTTDV', ev,
    `SELECT 1
               FROM inserted i
               JOIN DICHVU d ON d.MaDV = i.MaDV
               WHERE i.ThanhTien IS NULL
                  OR i.ThanhTien <> i.ChiSoDV * d.DonGia`, 'ThanhTien phải bằng ChiSoDV * DonGia của dịch vụ!');
  const TRG_SOTIENDV = (name, ev, src) => `CREATE TRIGGER ${name}
ON CHITIETTTDV
AFTER ${ev}
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE PHIEUTINHTIEN
    SET SoTienDichVu = ISNULL((SELECT SUM(c.ThanhTien)
                               FROM CHITIETTTDV c
                               WHERE c.MaPTT = PHIEUTINHTIEN.MaPTT), 0)
    WHERE MaPTT IN (SELECT MaPTT FROM ${src});
    -- TongTienTT = tiền dịch vụ + tiền thuê phòng (theo mô tả lược đồ) nên cập nhật luôn
    UPDATE PHIEUTINHTIEN
    SET TongTienTT = SoTienDichVu + SoTienThuePT
    WHERE MaPTT IN (SELECT MaPTT FROM ${src});
END;`;
  const TRG_TRIGIA = (name, ev, src) => `CREATE TRIGGER ${name}
ON CHITIETDT
AFTER ${ev}
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE DONTHUOC
    SET TriGiaDT = ISNULL((SELECT SUM(c.ThanhTien)
                           FROM CHITIETDT c
                           WHERE c.MaDT = DONTHUOC.MaDT), 0)
    WHERE MaDT IN (SELECT MaDT FROM ${src});
    -- TongTienTT = trị giá sau BHYT (theo mô tả lược đồ) nên cập nhật luôn
    UPDATE DONTHUOC
    SET TongTienTT = TriGiaDT * (1 - BHYTChiTra)
    WHERE MaDT IN (SELECT MaDT FROM ${src});
END;`;
  const NOTE_KT = 'Đề chỉ yêu cầu một thao tác nên chỉ cần một trigger. inserted chứa các dòng vừa thêm/sửa; nối với DICHVU để lấy đơn giá rồi so sánh. ' +
    'Viết IF EXISTS trên cả tập inserted (không gán vào biến) để đúng cả khi một lệnh thêm/sửa nhiều dòng. Vi phạm thì ROLLBACK TRANSACTION và báo lỗi bằng RAISERROR.';
  const NOTE_CN = 'Đây là thuộc tính tổng hợp nên trigger tự tính lại tổng cho các phiếu bị ảnh hưởng thay vì báo lỗi. ' +
    'Tính lại bằng SUM trên toàn bộ chi tiết (không cộng dồn từng dòng) để đúng cả khi một lệnh tác động nhiều dòng; ISNULL(…, 0) cho trường hợp phiếu không còn chi tiết nào.';
  const CHK = (table, name, cond) => `ALTER TABLE ${table} ADD CONSTRAINT ${name}\nCHECK (${cond});`;
  const NOTE_CHK = 'Ràng buộc miền giá trị trên một thuộc tính của một quan hệ → dùng CHECK, không cần trigger. Đặt tên CONSTRAINT để dễ xóa/sửa về sau. ';

  // ---- truy vấn dùng lại giữa các đề ----
  const Q_HD_MAX = (op, nguong) => `SELECT c.MaCD, c.HoTen
FROM CUDAN c
JOIN HOPDONG h ON h.MaCD = c.MaCD
JOIN PHIEUTINHTIEN p ON p.MaHD = h.MaHD
WHERE p.TinhTrangTT = N'Đã thanh toán'
  AND YEAR(p.NgayTinhTien) = 2024
  AND c.MaCD IN (SELECT MaCD
                 FROM HOPDONG
                 GROUP BY MaCD
                 HAVING COUNT(*) ${op} ALL (SELECT COUNT(*) FROM HOPDONG GROUP BY MaCD))
GROUP BY c.MaCD, c.HoTen
HAVING SUM(p.TongTienTT) > ${nguong};`;

  const EXAMS_TH = [
    /* ===================== 2024-2025 · Đề 101 ===================== */
    Object.assign({ id: '2425-101', ma: 'Đề 101', schema: 'qlpt' }, H2425, {
      parts: [
        D1(3, QLPT_Q1, DDL.qlpt(false), NOTE_DDL + ' CHITIETTTDV có khóa chính gồm 2 cột (MaPTT, MADV); đề in hoa “MADV” – SQL Server không phân biệt hoa thường tên cột nên các câu sau viết MaDV vẫn chạy.'),
        P('2.1', 'rbtv', 'check', 0.5, 'Diện tích của một căn phòng trọ có giá trị từ 10 đến 50 m2.',
          CHK('PHONGTRO', 'CK_PHONGTRO_DienTich', 'DienTich BETWEEN 10 AND 50'),
          NOTE_CHK + '“Từ 10 đến 50” lấy cả hai biên nên dùng BETWEEN (tương đương DienTich >= 10 AND DienTich <= 50).', {
            tests: [
              T(`INSERT INTO PHONGTRO (MaPT, TenPT, DienTich, GiaPT, TinhTrangPT)\nVALUES ('P99', N'Phòng thử', 50, 3000000, N'Trống');\nSELECT MaPT, DienTich FROM PHONGTRO WHERE MaPT = 'P99';`, { kq: 'Thêm được (50 m² nằm trong khoảng).' }),
              FAIL(`INSERT INTO PHONGTRO (MaPT, TenPT, DienTich, GiaPT, TinhTrangPT)\nVALUES ('P98', N'Phòng thử', 55, 3000000, N'Trống');`),
            ],
          }),
        P('2.2', 'rbtv', 'check', 0.5, 'Tình trạng thanh toán của phiếu tính tiền chỉ nhận một trong hai giá trị ‘Chưa thanh toán’ hoặc ‘Đã thanh toán’.',
          CHK('PHIEUTINHTIEN', 'CK_PTT_TinhTrangTT', `TinhTrangTT IN (N'Chưa thanh toán', N'Đã thanh toán')`),
          NOTE_CHK + 'Cột kiểu nvarchar nên chuỗi tiếng Việt viết N\'...\'.', {
            tests: [
              T(`UPDATE PHIEUTINHTIEN SET TinhTrangTT = N'Đã thanh toán' WHERE MaPTT = 'PT03';\nSELECT MaPTT, TinhTrangTT FROM PHIEUTINHTIEN WHERE MaPTT = 'PT03';`, { kq: 'Sửa được.' }),
              FAIL(`UPDATE PHIEUTINHTIEN SET TinhTrangTT = N'Đang xử lý' WHERE MaPTT = 'PT03';`),
            ],
          }),
        P('2.3', 'rbtv', 'trigger', 1, 'Số tiền của mỗi dịch vụ đã sử dụng (ThanhTien) trong chi tiết tính tiền được tính bằng chỉ số đã sử dụng (ChiSoDV) nhân với đơn giá (DonGia) của dịch vụ đó. Hãy viết trigger để tạo ràng buộc trên cho thao tác thêm mới một chi tiết sử dụng dịch vụ.',
          TRG_THANHTIEN('trg_CTTTDV_Them_ThanhTien', 'INSERT'), NOTE_KT, {
            tests: [
              T(`INSERT INTO CHITIETTTDV VALUES ('PT03', 'DV01', 10, 35000);   -- 10 * 3,500 = 35,000\nSELECT MaPTT, MaDV, ThanhTien FROM CHITIETTTDV WHERE MaPTT = 'PT03' AND MaDV = 'DV01';`, { kq: 'Thêm được (ThanhTien đúng bằng 35,000).' }),
              FAIL(`INSERT INTO CHITIETTTDV VALUES ('PT03', 'DV02', 2, 1000);    -- đúng phải là 2 * 15,000 = 30,000`),
            ],
          }),
        P('3.1', 'query', 'ket', 1, 'Liệt kê thông tin các phòng trọ (mã, tên phòng) có giá thuê trên 5,000,000 VNĐ cùng với thông tin cư dân (mã, họ tên) đã ký hợp đồng thuê các phòng đó trong năm 2024.', `
SELECT DISTINCT p.MaPT, p.TenPT, c.MaCD, c.HoTen
FROM PHONGTRO p
JOIN HOPDONG h ON h.MaPT = p.MaPT
JOIN CUDAN c ON c.MaCD = h.MaCD
WHERE p.GiaPT > 5000000
  AND YEAR(h.NgayKy) = 2024;`, '“Trên 5,000,000” là lớn hơn hẳn (>) nên phòng giá đúng 5,000,000 không lấy. Năm ký xét trên NgayKy của hợp đồng. DISTINCT để một cư dân ký 2 hợp đồng cùng phòng trong năm không bị lặp dòng.'),
        P('3.2', 'query', 'taphop', 1, 'Liệt kê các dịch vụ (mã, tên dịch vụ) đã được thanh toán trong các phiếu tính tiền của cả hai tháng 11 và tháng 12 năm 2024 cho hợp đồng có mã ‘HD002’.', `
SELECT d.MaDV, d.TenDV
FROM DICHVU d
JOIN CHITIETTTDV ct ON ct.MaDV = d.MaDV
JOIN PHIEUTINHTIEN p ON p.MaPTT = ct.MaPTT
WHERE p.MaHD = 'HD002'
  AND p.TinhTrangTT = N'Đã thanh toán'
  AND MONTH(p.NgayTinhTien) = 11 AND YEAR(p.NgayTinhTien) = 2024
INTERSECT
SELECT d.MaDV, d.TenDV
FROM DICHVU d
JOIN CHITIETTTDV ct ON ct.MaDV = d.MaDV
JOIN PHIEUTINHTIEN p ON p.MaPTT = ct.MaPTT
WHERE p.MaHD = 'HD002'
  AND p.TinhTrangTT = N'Đã thanh toán'
  AND MONTH(p.NgayTinhTien) = 12 AND YEAR(p.NgayTinhTien) = 2024;`,
          '“Cả hai tháng” = có ở tháng 11 VÀ có ở tháng 12 → giao (INTERSECT) hai tập. Không thể viết MONTH(...) = 11 AND MONTH(...) = 12 trong cùng một WHERE (một phiếu chỉ có một ngày). Nhớ lọc cả năm 2024 và tình trạng đã thanh toán.',
          { alt: [`
SELECT d.MaDV, d.TenDV
FROM DICHVU d
WHERE EXISTS (SELECT 1
              FROM CHITIETTTDV ct JOIN PHIEUTINHTIEN p ON p.MaPTT = ct.MaPTT
              WHERE ct.MaDV = d.MaDV AND p.MaHD = 'HD002' AND p.TinhTrangTT = N'Đã thanh toán'
                AND MONTH(p.NgayTinhTien) = 11 AND YEAR(p.NgayTinhTien) = 2024)
  AND EXISTS (SELECT 1
              FROM CHITIETTTDV ct JOIN PHIEUTINHTIEN p ON p.MaPTT = ct.MaPTT
              WHERE ct.MaDV = d.MaDV AND p.MaHD = 'HD002' AND p.TinhTrangTT = N'Đã thanh toán'
                AND MONTH(p.NgayTinhTien) = 12 AND YEAR(p.NgayTinhTien) = 2024);`.trim()] }),
        P('3.3', 'query', 'phepchia', 1, 'Tìm thông tin các phiếu tính tiền (mã phiếu tính tiền, mã hợp đồng) trong năm 2024 và đã sử dụng tất cả các dịch vụ có đơn giá từ 150,000 VNĐ trở xuống.', `
SELECT p.MaPTT, p.MaHD
FROM PHIEUTINHTIEN p
WHERE YEAR(p.NgayTinhTien) = 2024
  AND NOT EXISTS (SELECT *
                  FROM DICHVU d
                  WHERE d.DonGia <= 150000
                    AND NOT EXISTS (SELECT *
                                    FROM CHITIETTTDV ct
                                    WHERE ct.MaPTT = p.MaPTT
                                      AND ct.MaDV = d.MaDV));`,
          'Phép chia: “không tồn tại dịch vụ (đơn giá ≤ 150,000) nào mà phiếu này không dùng”. “Từ 150,000 trở xuống” lấy cả 150,000 (<=).',
          { alt: [`
SELECT p.MaPTT, p.MaHD
FROM PHIEUTINHTIEN p
JOIN CHITIETTTDV ct ON ct.MaPTT = p.MaPTT
JOIN DICHVU d ON d.MaDV = ct.MaDV
WHERE YEAR(p.NgayTinhTien) = 2024 AND d.DonGia <= 150000
GROUP BY p.MaPTT, p.MaHD
HAVING COUNT(DISTINCT ct.MaDV) = (SELECT COUNT(*) FROM DICHVU WHERE DonGia <= 150000);`.trim()] }),
        P('3.4', 'query', 'gomnhom', 1, 'Với mỗi hợp đồng, hãy cho biết số lượng phiếu tính tiền đã được thanh toán bằng phương thức ‘Chuyển khoản’ trong năm 2024. Thông tin hiển thị: Mã hợp đồng, mã cư dân, số lượng.', `
SELECT h.MaHD, h.MaCD, COUNT(p.MaPTT) AS SoLuong
FROM HOPDONG h
LEFT JOIN PHIEUTINHTIEN p ON p.MaHD = h.MaHD
                         AND p.TinhTrangTT = N'Đã thanh toán'
                         AND p.PhuongThucTT = N'Chuyển khoản'
                         AND YEAR(p.NgayTinhTien) = 2024
GROUP BY h.MaHD, h.MaCD;`,
          '“Với mỗi hợp đồng” nên dùng LEFT JOIN để hợp đồng không có phiếu nào vẫn hiện số lượng 0. Điều kiện lọc phiếu phải đặt trong ON: đặt ở WHERE sẽ loại các dòng NULL, biến LEFT JOIN thành JOIN thường. COUNT(p.MaPTT) (không phải COUNT(*)) để dòng NULL được đếm là 0. Nếu chỉ lấy hợp đồng có ít nhất 1 phiếu thì JOIN + WHERE + GROUP BY cũng thường được chấp nhận.',
          { alt: [`
SELECT h.MaHD, h.MaCD,
       (SELECT COUNT(*)
        FROM PHIEUTINHTIEN p
        WHERE p.MaHD = h.MaHD AND p.TinhTrangTT = N'Đã thanh toán'
          AND p.PhuongThucTT = N'Chuyển khoản' AND YEAR(p.NgayTinhTien) = 2024) AS SoLuong
FROM HOPDONG h;`.trim()] }),
        P('3.5', 'query', 'nhieunhat2', 1, 'Trong các cư dân có số lần ký hợp đồng nhiều nhất, tìm cư dân (mã, họ tên) có tổng số tiền đã thanh toán trong năm 2024 nhiều hơn 15,000,000 VNĐ.',
          Q_HD_MAX('>=', 15000000),
          'Hai bước: (1) truy vấn con tìm các cư dân có số hợp đồng nhiều nhất (HAVING COUNT(*) >= ALL …, giữ được người hòa); (2) với các cư dân đó, cộng TongTienTT của các phiếu đã thanh toán năm 2024 qua hợp đồng của họ rồi lọc HAVING SUM(...) > 15,000,000.'),
      ],
    }),

    /* ===================== 2024-2025 · Đề 102 ===================== */
    Object.assign({ id: '2425-102', ma: 'Đề 102', schema: 'qlpt' }, H2425, {
      parts: [
        D1(3, QLPT_Q1, DDL.qlpt(false), NOTE_DDL + ' CHITIETTTDV có khóa chính gồm 2 cột (MaPTT, MADV).'),
        P('2.1', 'rbtv', 'check', 0.5, 'Giá thuê phòng trọ có giá trị trong khoảng từ 500,000 VNĐ đến 20,000,000 VNĐ.',
          CHK('PHONGTRO', 'CK_PHONGTRO_GiaPT', 'GiaPT BETWEEN 500000 AND 20000000'),
          NOTE_CHK + 'Viết số không có dấu phẩy ngăn cách hàng nghìn.', {
            tests: [
              T(`UPDATE PHONGTRO SET GiaPT = 20000000 WHERE MaPT = 'P01';\nSELECT MaPT, GiaPT FROM PHONGTRO WHERE MaPT = 'P01';`, { kq: 'Sửa được (đúng biên 20,000,000).' }),
              FAIL(`UPDATE PHONGTRO SET GiaPT = 400000 WHERE MaPT = 'P01';`),
            ],
          }),
        P('2.2', 'rbtv', 'check', 0.5, 'Trạng thái cư dân chỉ nhận một trong hai giá trị ‘Đang ở’ hoặc ‘Đã rời đi’.',
          CHK('CUDAN', 'CK_CUDAN_TrangThaiCD', `TrangThaiCD IN (N'Đang ở', N'Đã rời đi')`),
          NOTE_CHK + 'Chuỗi tiếng Việt viết N\'...\'.', {
            tests: [
              T(`UPDATE CUDAN SET TrangThaiCD = N'Đã rời đi' WHERE MaCD = 'C07';\nSELECT MaCD, TrangThaiCD FROM CUDAN WHERE MaCD = 'C07';`, { kq: 'Sửa được.' }),
              FAIL(`UPDATE CUDAN SET TrangThaiCD = N'Tạm vắng' WHERE MaCD = 'C07';`),
            ],
          }),
        P('2.3', 'rbtv', 'trigger', 1, 'Số tiền của mỗi dịch vụ đã sử dụng (ThanhTien) trong chi tiết tính tiền được tính bằng chỉ số đã sử dụng (ChiSoDV) nhân với đơn giá (DonGia) của dịch vụ đó. Hãy viết trigger để tạo ràng buộc trên cho thao tác sửa một chi tiết sử dụng dịch vụ.',
          TRG_THANHTIEN('trg_CTTTDV_Sua_ThanhTien', 'UPDATE'), NOTE_KT + ' Với thao tác sửa, inserted chứa giá trị sau khi sửa.', {
            tests: [
              T(`UPDATE CHITIETTTDV SET ChiSoDV = 130, ThanhTien = 130 * 3500\nWHERE MaPTT = 'PT01' AND MaDV = 'DV01';\nSELECT MaPTT, MaDV, ChiSoDV, ThanhTien FROM CHITIETTTDV WHERE MaPTT = 'PT01' AND MaDV = 'DV01';`, { kq: 'Sửa được (sửa chỉ số và thành tiền cùng lúc).' }),
              FAIL(`UPDATE CHITIETTTDV SET ChiSoDV = 130          -- ThanhTien vẫn là 120 * 3,500\nWHERE MaPTT = 'PT01' AND MaDV = 'DV01';`),
            ],
          }),
        P('3.1', 'query', 'ket', 1, 'Liệt kê thông tin các cư dân (mã, họ tên) cùng thông tin phòng trọ (mã, tên phòng) mà cư dân đó đã ký hợp đồng với trạng thái hợp đồng ‘Đã hết hạn’ trong năm 2024.', `
SELECT DISTINCT c.MaCD, c.HoTen, p.MaPT, p.TenPT
FROM CUDAN c
JOIN HOPDONG h ON h.MaCD = c.MaCD
JOIN PHONGTRO p ON p.MaPT = h.MaPT
WHERE h.TrangThaiHD = N'Đã hết hạn'
  AND YEAR(h.NgayKy) = 2024;`,
          '“Trong năm 2024” ở đây hiểu là ký hợp đồng trong năm 2024 (NgayKy). Nếu hiểu là hết hạn trong năm 2024 thì thay NgayKy bằng NgayHetHan (dữ liệu mẫu sẽ có thêm HD003 ký 2023, hết hạn 03/2024). Khi đi thi nên ghi chú cách hiểu của mình ngay trên câu lệnh.'),
        P('3.2', 'query', 'taphop', 1, 'Tìm các hợp đồng (mã hợp đồng, mã phòng trọ) đã thanh toán các phiếu tính tiền trong năm 2024 nhưng không sử dụng dịch vụ nào có chỉ số từ 5 trở lên trong những chi tiết của phiếu tính tiền đó.', `
SELECT DISTINCT h.MaHD, h.MaPT
FROM HOPDONG h
JOIN PHIEUTINHTIEN p ON p.MaHD = h.MaHD
WHERE p.TinhTrangTT = N'Đã thanh toán'
  AND YEAR(p.NgayTinhTien) = 2024
  AND NOT EXISTS (SELECT 1
                  FROM PHIEUTINHTIEN p2
                  JOIN CHITIETTTDV ct ON ct.MaPTT = p2.MaPTT
                  WHERE p2.MaHD = h.MaHD
                    AND p2.TinhTrangTT = N'Đã thanh toán'
                    AND YEAR(p2.NgayTinhTien) = 2024
                    AND ct.ChiSoDV >= 5);`,
          'Hiệu hai tập: hợp đồng có phiếu đã thanh toán năm 2024, trừ đi hợp đồng có chi tiết với chỉ số ≥ 5 trong chính các phiếu đó. “Từ 5 trở lên” lấy cả 5 (>=).',
          { alt: [`
SELECT h.MaHD, h.MaPT
FROM HOPDONG h
JOIN PHIEUTINHTIEN p ON p.MaHD = h.MaHD
WHERE p.TinhTrangTT = N'Đã thanh toán' AND YEAR(p.NgayTinhTien) = 2024
EXCEPT
SELECT h.MaHD, h.MaPT
FROM HOPDONG h
JOIN PHIEUTINHTIEN p ON p.MaHD = h.MaHD
JOIN CHITIETTTDV ct ON ct.MaPTT = p.MaPTT
WHERE p.TinhTrangTT = N'Đã thanh toán' AND YEAR(p.NgayTinhTien) = 2024
  AND ct.ChiSoDV >= 5;`.trim()] }),
        P('3.3', 'query', 'phepchia', 1, 'Tìm thông tin các dịch vụ (mã, tên dịch vụ) có đơn giá trên 10,000 VNĐ và có trong chi tiết của tất cả các phiếu tính tiền ngày 15/12/2024.', `
SELECT d.MaDV, d.TenDV
FROM DICHVU d
WHERE d.DonGia > 10000
  AND NOT EXISTS (SELECT *
                  FROM PHIEUTINHTIEN p
                  WHERE p.NgayTinhTien = '20241215'   -- yyyymmdd: không phụ thuộc SET DATEFORMAT
                    AND NOT EXISTS (SELECT *
                                    FROM CHITIETTTDV ct
                                    WHERE ct.MaPTT = p.MaPTT
                                      AND ct.MaDV = d.MaDV));`,
          'Phép chia: tập bị chia là các phiếu ngày 15/12/2024. Ngày viết \'20241215\' (dạng yyyymmdd) để chạy đúng với mọi SET DATEFORMAT. Lưu ý: nếu không có phiếu nào ngày đó thì cách NOT EXISTS trả về mọi dịch vụ, còn cách đếm trả về rỗng.',
          { alt: [`
SELECT d.MaDV, d.TenDV
FROM DICHVU d
JOIN CHITIETTTDV ct ON ct.MaDV = d.MaDV
JOIN PHIEUTINHTIEN p ON p.MaPTT = ct.MaPTT
WHERE d.DonGia > 10000 AND p.NgayTinhTien = '20241215'
GROUP BY d.MaDV, d.TenDV
HAVING COUNT(DISTINCT p.MaPTT) = (SELECT COUNT(*) FROM PHIEUTINHTIEN
                                  WHERE NgayTinhTien = '20241215');`.trim()] }),
        P('3.4', 'query', 'gomnhom', 1, 'Với mỗi hợp đồng đã hết hạn, hãy cho biết số lượng phiếu tính tiền trong năm 2024 đã được thanh toán. Thông tin hiển thị: Mã hợp đồng, mã cư dân, số lượng.', `
SELECT h.MaHD, h.MaCD, COUNT(p.MaPTT) AS SoLuong
FROM HOPDONG h
LEFT JOIN PHIEUTINHTIEN p ON p.MaHD = h.MaHD
                         AND p.TinhTrangTT = N'Đã thanh toán'
                         AND YEAR(p.NgayTinhTien) = 2024
WHERE h.TrangThaiHD = N'Đã hết hạn'
GROUP BY h.MaHD, h.MaCD;`,
          'Điều kiện trên hợp đồng (đã hết hạn) để ở WHERE; điều kiện trên phiếu để trong ON của LEFT JOIN, nhờ vậy hợp đồng không có phiếu thỏa vẫn hiện số lượng 0.',
          { alt: [`
SELECT h.MaHD, h.MaCD,
       (SELECT COUNT(*) FROM PHIEUTINHTIEN p
        WHERE p.MaHD = h.MaHD AND p.TinhTrangTT = N'Đã thanh toán'
          AND YEAR(p.NgayTinhTien) = 2024) AS SoLuong
FROM HOPDONG h
WHERE h.TrangThaiHD = N'Đã hết hạn';`.trim()] }),
        P('3.5', 'query', 'nhieunhat2', 1, 'Trong các cư dân có số lần ký hợp đồng ít nhất, tìm cư dân (mã, họ tên) có tổng số tiền đã thanh toán trong năm 2024 nhiều hơn 5,000,000 VNĐ.',
          Q_HD_MAX('<=', 5000000),
          'Giống đề 101 nhưng đổi >= ALL thành <= ALL. “Ít nhất” xét trên các cư dân đã ký ít nhất một hợp đồng (GROUP BY trên HOPDONG). Cư dân ít hợp đồng nhất mà chưa thanh toán phiếu nào sẽ bị JOIN loại – không sai vì tổng của họ là 0, không thể > 5,000,000.'),
      ],
    }),

    /* ===================== 2024-2025 · Đề 201 ===================== */
    Object.assign({ id: '2425-201', ma: 'Đề 201', schema: 'qlpt2' }, H2425, {
      parts: [
        D1(3, QLPT_Q1, DDL.qlpt(true), NOTE_DDL + ' Đề 201, 202 có thêm cột LoaiPT trong PHONGTRO.'),
        P('2.1', 'rbtv', 'check', 0.5, 'Đơn giá của các dịch vụ có giá trị từ 2,000 VNĐ đến 500,000 VNĐ.',
          CHK('DICHVU', 'CK_DICHVU_DonGia', 'DonGia BETWEEN 2000 AND 500000'),
          NOTE_CHK + '“Từ … đến …” lấy cả hai biên.', {
            tests: [
              T(`INSERT INTO DICHVU VALUES ('DV99', N'Giặt sấy', 2000);\nSELECT MaDV, DonGia FROM DICHVU WHERE MaDV = 'DV99';`, { kq: 'Thêm được (đúng biên 2,000).' }),
              FAIL(`INSERT INTO DICHVU VALUES ('DV98', N'Giặt sấy', 1000);`),
            ],
          }),
        P('2.2', 'rbtv', 'check', 0.5, 'Loại phòng trọ chỉ nhận một trong các giá trị ‘Kiot’, ‘Có gác xép’, ‘Không gác xép’.',
          CHK('PHONGTRO', 'CK_PHONGTRO_LoaiPT', `LoaiPT IN (N'Kiot', N'Có gác xép', N'Không gác xép')`),
          NOTE_CHK + 'Chuỗi tiếng Việt viết N\'...\'.', {
            tests: [
              T(`UPDATE PHONGTRO SET LoaiPT = N'Kiot' WHERE MaPT = 'P01';\nSELECT MaPT, LoaiPT FROM PHONGTRO WHERE MaPT = 'P01';`, { kq: 'Sửa được.' }),
              FAIL(`UPDATE PHONGTRO SET LoaiPT = N'Căn hộ' WHERE MaPT = 'P01';`),
            ],
          }),
        P('2.3', 'rbtv', 'capnhat', 1, 'Số tiền của các dịch vụ đã sử dụng (SoTienDichVu) trong phiếu tính tiền được tính bằng tổng thành tiền của các chi tiết sử dụng dịch vụ (ThanhTien) của phiếu tính tiền đó. Hãy viết trigger để tạo ràng buộc trên cho thao tác thêm mới một chi tiết sử dụng dịch vụ.',
          TRG_SOTIENDV('trg_CTTTDV_Them_SoTienDichVu', 'INSERT', 'inserted'), NOTE_CN, {
            tests: [
              T(`INSERT INTO CHITIETTTDV VALUES ('PT03', 'DV01', 10, 35000);\nSELECT MaPTT, SoTienDichVu, TongTienTT FROM PHIEUTINHTIEN WHERE MaPTT = 'PT03';`,
                { expect: ['PT03|185000.0000|5185000.0000'], kq: 'PT03: SoTienDichVu 150,000 → 185,000; TongTienTT → 5,185,000.' }),
              T(`INSERT INTO CHITIETTTDV VALUES ('PT03', 'DV02', 2, 30000), ('PT08', 'DV04', 1, 20000);\nSELECT MaPTT, SoTienDichVu, TongTienTT FROM PHIEUTINHTIEN WHERE MaPTT IN ('PT03', 'PT08');`,
                { expect: ['PT03|180000.0000|5180000.0000', 'PT08|410000.0000|2910000.0000'], kq: 'Một lệnh thêm 2 dòng vào 2 phiếu: cả hai phiếu đều được tính lại (PT03 → 180,000; PT08 → 410,000).' }),
            ],
          }),
        P('3.1', 'query', 'ket', 1, 'Liệt kê thông tin các phiếu tính tiền (mã phiếu tính tiền, mã hợp đồng) trong năm 2024 cùng với thông tin chi tiết của dịch vụ (chỉ số, thành tiền) đã sử dụng có tên là ‘Điện’.', `
SELECT p.MaPTT, p.MaHD, ct.ChiSoDV, ct.ThanhTien
FROM PHIEUTINHTIEN p
JOIN CHITIETTTDV ct ON ct.MaPTT = p.MaPTT
JOIN DICHVU d ON d.MaDV = ct.MaDV
WHERE YEAR(p.NgayTinhTien) = 2024
  AND d.TenDV = N'Điện';`, 'Nối 3 bảng theo khóa ngoại, lọc theo tên dịch vụ (không dùng mã DV01 vì đề cho tên).'),
        P('3.2', 'query', 'taphop', 1, 'Tìm các phòng trọ (mã, tên phòng trọ) thuộc loại ‘Không gác xép’ được ký hợp đồng trong năm 2024 nhưng chưa có phiếu tính tiền nào có tổng tiền thanh toán lớn hơn 4,000,000 VNĐ và thanh toán bằng phương thức ‘Chuyển khoản’.', `
SELECT DISTINCT pt.MaPT, pt.TenPT
FROM PHONGTRO pt
JOIN HOPDONG h ON h.MaPT = pt.MaPT
WHERE pt.LoaiPT = N'Không gác xép'
  AND YEAR(h.NgayKy) = 2024
  AND NOT EXISTS (SELECT 1
                  FROM HOPDONG h2
                  JOIN PHIEUTINHTIEN p ON p.MaHD = h2.MaHD
                  WHERE h2.MaPT = pt.MaPT
                    AND p.TongTienTT > 4000000
                    AND p.PhuongThucTT = N'Chuyển khoản');`,
          '“Nhưng chưa có …” là phép hiệu: tập phòng thỏa điều kiện đầu trừ đi tập phòng đã có phiếu (> 4,000,000 và chuyển khoản). Hai điều kiện của phiếu phải cùng đúng trên một phiếu nên đặt chung trong một truy vấn con.',
          { alt: [`
SELECT pt.MaPT, pt.TenPT
FROM PHONGTRO pt
JOIN HOPDONG h ON h.MaPT = pt.MaPT
WHERE pt.LoaiPT = N'Không gác xép' AND YEAR(h.NgayKy) = 2024
EXCEPT
SELECT pt.MaPT, pt.TenPT
FROM PHONGTRO pt
JOIN HOPDONG h ON h.MaPT = pt.MaPT
JOIN PHIEUTINHTIEN p ON p.MaHD = h.MaHD
WHERE p.TongTienTT > 4000000 AND p.PhuongThucTT = N'Chuyển khoản';`.trim()] }),
        P('3.3', 'query', 'phepchia', 1, 'Tìm thông tin cư dân (mã, họ tên) đang ở và đã ký hợp đồng thuê tất cả các phòng trọ thuộc loại ‘Kiot’ và diện tích bằng 40 m2.', `
SELECT c.MaCD, c.HoTen
FROM CUDAN c
WHERE c.TrangThaiCD = N'Đang ở'
  AND NOT EXISTS (SELECT *
                  FROM PHONGTRO pt
                  WHERE pt.LoaiPT = N'Kiot' AND pt.DienTich = 40
                    AND NOT EXISTS (SELECT *
                                    FROM HOPDONG h
                                    WHERE h.MaCD = c.MaCD
                                      AND h.MaPT = pt.MaPT));`,
          'Phép chia: tập bị chia là các phòng Kiot 40 m². Điều kiện “đang ở” đặt ở truy vấn ngoài cùng (trên cư dân).',
          { alt: [`
SELECT c.MaCD, c.HoTen
FROM CUDAN c
JOIN HOPDONG h ON h.MaCD = c.MaCD
JOIN PHONGTRO pt ON pt.MaPT = h.MaPT
WHERE c.TrangThaiCD = N'Đang ở' AND pt.LoaiPT = N'Kiot' AND pt.DienTich = 40
GROUP BY c.MaCD, c.HoTen
HAVING COUNT(DISTINCT h.MaPT) = (SELECT COUNT(*) FROM PHONGTRO
                                 WHERE LoaiPT = N'Kiot' AND DienTich = 40);`.trim()] }),
        P('3.4', 'query', 'gomnhom', 1, 'Với mỗi cư dân đã rời đi, hãy thống kê số lượng hợp đồng có ngày ký từ năm 2022 đến năm 2024. Thông tin hiển thị: Mã cư dân, họ tên cư dân, số lượng hợp đồng.', `
SELECT c.MaCD, c.HoTen, COUNT(h.MaHD) AS SoLuongHD
FROM CUDAN c
LEFT JOIN HOPDONG h ON h.MaCD = c.MaCD
                   AND YEAR(h.NgayKy) BETWEEN 2022 AND 2024
WHERE c.TrangThaiCD = N'Đã rời đi'
GROUP BY c.MaCD, c.HoTen;`,
          '“Từ năm 2022 đến năm 2024” lấy cả hai năm biên. LEFT JOIN + điều kiện năm trong ON để cư dân không có hợp đồng nào trong khoảng vẫn hiện 0.',
          { alt: [`
SELECT c.MaCD, c.HoTen,
       (SELECT COUNT(*) FROM HOPDONG h
        WHERE h.MaCD = c.MaCD AND YEAR(h.NgayKy) BETWEEN 2022 AND 2024) AS SoLuongHD
FROM CUDAN c
WHERE c.TrangThaiCD = N'Đã rời đi';`.trim()] }),
        P('3.5', 'query', 'nhieunhat2', 1, 'Trong các hợp đồng có số lượng phiếu tính tiền đã thanh toán từ 2 trở lên, tìm mã hợp đồng có tổng chỉ số đã sử dụng của dịch vụ có tên là ‘Điện’ ít nhất.', `
SELECT h.MaHD
FROM HOPDONG h
JOIN PHIEUTINHTIEN p ON p.MaHD = h.MaHD
JOIN CHITIETTTDV ct ON ct.MaPTT = p.MaPTT
JOIN DICHVU d ON d.MaDV = ct.MaDV
WHERE d.TenDV = N'Điện'
  AND h.MaHD IN (SELECT MaHD FROM PHIEUTINHTIEN
                 WHERE TinhTrangTT = N'Đã thanh toán'
                 GROUP BY MaHD HAVING COUNT(*) >= 2)
GROUP BY h.MaHD
HAVING SUM(ct.ChiSoDV) <= ALL (SELECT SUM(ct2.ChiSoDV)
                               FROM PHIEUTINHTIEN p2
                               JOIN CHITIETTTDV ct2 ON ct2.MaPTT = p2.MaPTT
                               JOIN DICHVU d2 ON d2.MaDV = ct2.MaDV
                               WHERE d2.TenDV = N'Điện'
                                 AND p2.MaHD IN (SELECT MaHD FROM PHIEUTINHTIEN
                                                 WHERE TinhTrangTT = N'Đã thanh toán'
                                                 GROUP BY MaHD HAVING COUNT(*) >= 2)
                               GROUP BY p2.MaHD);`,
          'Lọc trước rồi mới so: tập so sánh trong <= ALL cũng phải chỉ gồm các hợp đồng có ≥ 2 phiếu đã thanh toán, nếu không sẽ so với cả hợp đồng không đủ điều kiện và có thể ra rỗng. Hợp đồng chưa dùng điện lần nào không được xét (không có dòng ‘Điện’ để cộng).'),
      ],
    }),

    /* ===================== 2024-2025 · Đề 202 ===================== */
    Object.assign({ id: '2425-202', ma: 'Đề 202', schema: 'qlpt2' }, H2425, {
      parts: [
        D1(3, QLPT_Q1, DDL.qlpt(true), NOTE_DDL + ' Đề 201, 202 có thêm cột LoaiPT trong PHONGTRO.'),
        P('2.1', 'rbtv', 'check', 0.5, 'Ngày ký hợp đồng không được lớn hơn ngày hết hạn hợp đồng.',
          CHK('HOPDONG', 'CK_HOPDONG_NgayKy', 'NgayKy <= NgayHetHan'),
          NOTE_CHK + 'CHECK so sánh được 2 cột của cùng một dòng. “Không được lớn hơn” nghĩa là <= (bằng nhau vẫn hợp lệ).', {
            tests: [
              T(`INSERT INTO HOPDONG VALUES ('HD099', 'C07', 'P09', '20250101', '20250101', N'Đang thuê');\nSELECT MaHD, NgayKy, NgayHetHan FROM HOPDONG WHERE MaHD = 'HD099';`, { kq: 'Thêm được (ký và hết hạn cùng ngày).' }),
              FAIL(`INSERT INTO HOPDONG VALUES ('HD098', 'C07', 'P09', '20250101', '20241231', N'Đang thuê');`),
            ],
          }),
        P('2.2', 'rbtv', 'check', 0.5, 'Tình trạng phòng trọ chỉ nhận một trong hai giá trị ‘Trống’ hoặc ‘Đã cho thuê’.',
          CHK('PHONGTRO', 'CK_PHONGTRO_TinhTrangPT', `TinhTrangPT IN (N'Trống', N'Đã cho thuê')`),
          NOTE_CHK + 'Chuỗi tiếng Việt viết N\'...\'.', {
            tests: [
              T(`UPDATE PHONGTRO SET TinhTrangPT = N'Trống' WHERE MaPT = 'P08';\nSELECT MaPT, TinhTrangPT FROM PHONGTRO WHERE MaPT = 'P08';`, { kq: 'Sửa được.' }),
              FAIL(`UPDATE PHONGTRO SET TinhTrangPT = N'Đang sửa chữa' WHERE MaPT = 'P08';`),
            ],
          }),
        P('2.3', 'rbtv', 'capnhat', 1, 'Số tiền của các dịch vụ đã sử dụng (SoTienDichVu) trong phiếu tính tiền được tính bằng tổng thành tiền của các chi tiết sử dụng dịch vụ (ThanhTien) của phiếu tính tiền đó. Hãy viết trigger để tạo ràng buộc trên cho thao tác xóa một chi tiết sử dụng dịch vụ.',
          TRG_SOTIENDV('trg_CTTTDV_Xoa_SoTienDichVu', 'DELETE', 'deleted'), NOTE_CN + ' Với thao tác xóa, các dòng vừa xóa nằm trong bảng deleted.', {
            tests: [
              T(`DELETE FROM CHITIETTTDV WHERE MaPTT = 'PT01' AND MaDV = 'DV05';\nSELECT MaPTT, SoTienDichVu, TongTienTT FROM PHIEUTINHTIEN WHERE MaPTT = 'PT01';`,
                { expect: ['PT01|645000.0000|5645000.0000'], kq: 'PT01: SoTienDichVu 745,000 → 645,000; TongTienTT → 5,645,000.' }),
              T(`DELETE FROM CHITIETTTDV WHERE MaPTT = 'PT03';   -- xóa hết chi tiết của phiếu\nSELECT MaPTT, CAST(SoTienDichVu AS int) AS SoTienDichVu, TongTienTT FROM PHIEUTINHTIEN WHERE MaPTT = 'PT03';`,
                { expect: ['PT03|0|5000000.0000'], kq: 'Phiếu không còn chi tiết: SoTienDichVu = 0 (nhờ ISNULL), TongTienTT = 5,000,000.' }),
            ],
          }),
        P('3.1', 'query', 'ket', 1, 'Liệt kê thông tin các phòng trọ (mã, tên phòng trọ) có tình trạng ‘Đã cho thuê’ cùng thông tin phiếu tính tiền (mã phiếu tính tiền, tổng tiền thanh toán) trong năm 2024 của phòng trọ đó.', `
SELECT pt.MaPT, pt.TenPT, p.MaPTT, p.TongTienTT
FROM PHONGTRO pt
JOIN HOPDONG h ON h.MaPT = pt.MaPT
JOIN PHIEUTINHTIEN p ON p.MaHD = h.MaHD
WHERE pt.TinhTrangPT = N'Đã cho thuê'
  AND YEAR(p.NgayTinhTien) = 2024;`, 'Phiếu tính tiền không nối thẳng với phòng mà qua hợp đồng: PHONGTRO → HOPDONG → PHIEUTINHTIEN.'),
        P('3.2', 'query', 'taphop', 1, 'Liệt kê các cư dân (mã, họ tên) đã ký hợp đồng thuê các phòng trọ có diện tích trên 20 m2 thuộc cả hai loại ‘Kiot’ và ‘Có gác xép’ trong năm 2024.', `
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
WHERE pt.DienTich > 20 AND pt.LoaiPT = N'Có gác xép' AND YEAR(h.NgayKy) = 2024;`,
          '“Thuộc cả hai loại” là phép giao: cư dân có hợp đồng thuê phòng Kiot VÀ có hợp đồng thuê phòng có gác xép. Viết LoaiPT = N\'Kiot\' AND LoaiPT = N\'Có gác xép\' trong cùng WHERE luôn rỗng vì một phòng chỉ có một loại.',
          { alt: [`
SELECT c.MaCD, c.HoTen
FROM CUDAN c
WHERE c.MaCD IN (SELECT h.MaCD FROM HOPDONG h JOIN PHONGTRO pt ON pt.MaPT = h.MaPT
                 WHERE pt.DienTich > 20 AND pt.LoaiPT = N'Kiot' AND YEAR(h.NgayKy) = 2024)
  AND c.MaCD IN (SELECT h.MaCD FROM HOPDONG h JOIN PHONGTRO pt ON pt.MaPT = h.MaPT
                 WHERE pt.DienTich > 20 AND pt.LoaiPT = N'Có gác xép' AND YEAR(h.NgayKy) = 2024);`.trim()] }),
        P('3.3', 'query', 'phepchia', 1, 'Tìm thông tin các phiếu tính tiền (mã phiếu tính tiền, mã hợp đồng) có tổng tiền thanh toán trên 2,000,000 VNĐ, thanh toán bằng phương thức ‘Tiền mặt’ và đã sử dụng tất cả các dịch vụ có đơn giá từ 50,000 trở xuống.', `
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
                                      AND ct.MaDV = d.MaDV));`,
          'Phép chia với điều kiện lọc thêm trên phiếu (tổng tiền, phương thức) đặt ở truy vấn ngoài cùng.',
          { alt: [`
SELECT p.MaPTT, p.MaHD
FROM PHIEUTINHTIEN p
JOIN CHITIETTTDV ct ON ct.MaPTT = p.MaPTT
JOIN DICHVU d ON d.MaDV = ct.MaDV
WHERE p.TongTienTT > 2000000 AND p.PhuongThucTT = N'Tiền mặt' AND d.DonGia <= 50000
GROUP BY p.MaPTT, p.MaHD
HAVING COUNT(DISTINCT ct.MaDV) = (SELECT COUNT(*) FROM DICHVU WHERE DonGia <= 50000);`.trim()] }),
        P('3.4', 'query', 'gomnhom', 1, 'Với mỗi cư dân đang ở, hãy thống kê số lượng hợp đồng có trạng thái hợp đồng ‘Đã hết hạn’ và có ngày hết hạn trong năm 2024. Thông tin hiển thị: Mã cư dân, họ tên cư dân, số lượng hợp đồng.', `
SELECT c.MaCD, c.HoTen, COUNT(h.MaHD) AS SoLuongHD
FROM CUDAN c
LEFT JOIN HOPDONG h ON h.MaCD = c.MaCD
                   AND h.TrangThaiHD = N'Đã hết hạn'
                   AND YEAR(h.NgayHetHan) = 2024
WHERE c.TrangThaiCD = N'Đang ở'
GROUP BY c.MaCD, c.HoTen;`,
          'Hợp đồng ‘Đã hủy’ dù hết hạn trong 2024 vẫn không tính vì đề yêu cầu trạng thái ‘Đã hết hạn’. LEFT JOIN để cư dân đang ở chưa có hợp đồng thỏa vẫn hiện 0.',
          { alt: [`
SELECT c.MaCD, c.HoTen,
       (SELECT COUNT(*) FROM HOPDONG h
        WHERE h.MaCD = c.MaCD AND h.TrangThaiHD = N'Đã hết hạn'
          AND YEAR(h.NgayHetHan) = 2024) AS SoLuongHD
FROM CUDAN c
WHERE c.TrangThaiCD = N'Đang ở';`.trim()] }),
        P('3.5', 'query', 'nhieunhat2', 1, 'Trong các hợp đồng có tổng chỉ số đã sử dụng của dịch vụ có tên là ‘Điện’ ít nhất, tìm mã hợp đồng có số lượng phiếu tính tiền đã thanh toán từ 2 trở lên.', `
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
HAVING COUNT(*) >= 2;`,
          'Ngược thứ tự với đề 201: tìm nhóm “ít điện nhất” trên mọi hợp đồng trước, rồi mới lọc hợp đồng có ≥ 2 phiếu đã thanh toán. Nếu nhóm ít nhất không có hợp đồng nào đủ 2 phiếu thì kết quả rỗng – đó là đúng nghĩa đề.'),
      ],
    }),

    /* ===================== 2024-2025 · Đề 301 ===================== */
    Object.assign({ id: '2425-301', ma: 'Đề 301', schema: 'qlkb' }, H2425, {
      ghiChu: ['Đề in kiểu của CCCD là “nvachar(12)” – lời giải hiểu là nvarchar(12).'],
      parts: [
        D1(3, QLKB_Q1, DDL.qlkb, NOTE_DDL + ' CHITIETDT có khóa chính gồm 2 cột (MaDT, MaThuoc).'),
        P('2.1', 'rbtv', 'check', 0.5, 'Tỷ lệ chi phí do bảo hiểm y tế chi trả của mỗi bệnh nhân có giá trị từ 0 đến 0.7.',
          CHK('BENHNHAN', 'CK_BENHNHAN_BHYTChiTra', 'BHYTChiTra BETWEEN 0 AND 0.7'),
          NOTE_CHK + 'Ràng buộc đặt trên BENHNHAN (“của mỗi bệnh nhân”), không phải trên DONTHUOC.', {
            tests: [
              T(`UPDATE BENHNHAN SET BHYTChiTra = 0 WHERE MaBN = 'BN03';\nSELECT MaBN, BHYTChiTra FROM BENHNHAN WHERE MaBN = 'BN03';`, { kq: 'Sửa được (đúng biên 0).' }),
              FAIL(`UPDATE BENHNHAN SET BHYTChiTra = 0.8 WHERE MaBN = 'BN03';`),
            ],
          }),
        P('2.2', 'rbtv', 'check', 0.5, 'Tình trạng thanh toán của đơn thuốc chỉ nhận một trong hai giá trị ‘Chưa thanh toán’ hoặc ‘Đã thanh toán’.',
          CHK('DONTHUOC', 'CK_DONTHUOC_TinhTrangDT', `TinhTrangDT IN (N'Chưa thanh toán', N'Đã thanh toán')`),
          NOTE_CHK + 'Chuỗi tiếng Việt viết N\'...\'.', {
            tests: [
              T(`UPDATE DONTHUOC SET TinhTrangDT = N'Đã thanh toán' WHERE MaDT = 'DT06';\nSELECT MaDT, TinhTrangDT FROM DONTHUOC WHERE MaDT = 'DT06';`, { kq: 'Sửa được.' }),
              FAIL(`UPDATE DONTHUOC SET TinhTrangDT = N'Đã hủy' WHERE MaDT = 'DT06';`),
            ],
          }),
        P('2.3', 'rbtv', 'capnhat', 1, 'Trị giá của đơn thuốc (TriGiaDT) được tính bằng tổng thành tiền (ThanhTien) của các chi tiết thuộc đơn thuốc đó. Hãy viết trigger để tạo ràng buộc trên cho thao tác thêm mới một chi tiết đơn thuốc.',
          TRIGIA_301(), NOTE_CN.replace('các phiếu', 'các đơn thuốc').replace('phiếu không còn', 'đơn không còn'), {
            tests: [
              T(`INSERT INTO CHITIETDT VALUES ('DT06', 'T03', 5, 5000);\nSELECT MaDT, TriGiaDT, TongTienTT FROM DONTHUOC WHERE MaDT = 'DT06';`,
                { expect: ['DT06|50000.0000|50000.0000'], kq: 'DT06: TriGiaDT 45,000 → 50,000 (bệnh nhân không có BHYT nên TongTienTT = 50,000).' }),
              T(`INSERT INTO CHITIETDT VALUES ('DT01', 'T05', 1, 30000), ('DT14', 'T03', 10, 10000);\nSELECT MaDT, TriGiaDT, TongTienTT FROM DONTHUOC WHERE MaDT IN ('DT01', 'DT14');`,
                { expect: ['DT01|135000.0000|40500.0000', 'DT14|40000.0000|24000.0000'], kq: 'Thêm 2 dòng vào 2 đơn: DT01 → 135,000 (BHYT 70% → trả 40,500); DT14 → 40,000 (BHYT 40% → trả 24,000).' }),
            ],
          }),
        P('3.1', 'query', 'ket', 1, 'Liệt kê thông tin các bác sĩ (mã, họ tên) thuộc chuyên khoa ‘Tai mũi họng’ cùng với thông tin các bệnh nhân (mã, họ tên) mà bác sĩ đó khám bệnh trong năm 2024.', `
SELECT DISTINCT bs.MaBS, bs.HoTenBS, bn.MaBN, bn.HoTenBN
FROM BACSI bs
JOIN KHAMBENH kb ON kb.MaBS = bs.MaBS
JOIN BENHNHAN bn ON bn.MaBN = kb.MaBN
WHERE bs.ChuyenKhoa = N'Tai mũi họng'
  AND YEAR(kb.NgayKham) = 2024;`, 'DISTINCT vì một bệnh nhân có thể được cùng bác sĩ khám nhiều lần trong năm.'),
        P('3.2', 'query', 'taphop', 1, 'Liệt kê các bệnh nhân (mã, họ tên) đã được khám bệnh trong năm 2024 nhưng không có đơn thuốc nào đã thanh toán có tổng tiền thanh toán từ 100,000 VNĐ trở lên.', `
SELECT DISTINCT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
WHERE YEAR(kb.NgayKham) = 2024
  AND bn.MaBN NOT IN (SELECT kb2.MaBN
                      FROM KHAMBENH kb2
                      JOIN DONTHUOC dt ON dt.MaKB = kb2.MaKB
                      WHERE dt.TinhTrangDT = N'Đã thanh toán'
                        AND dt.TongTienTT >= 100000);`,
          'Hiệu hai tập. Đơn chưa thanh toán dù ≥ 100,000 vẫn không loại bệnh nhân (vì đề nói “đã thanh toán”). Cột trong NOT IN (MaBN) không NULL nên dùng NOT IN an toàn.',
          { alt: [`
SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
WHERE YEAR(kb.NgayKham) = 2024
EXCEPT
SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
JOIN DONTHUOC dt ON dt.MaKB = kb.MaKB
WHERE dt.TinhTrangDT = N'Đã thanh toán' AND dt.TongTienTT >= 100000;`.trim()] }),
        P('3.3', 'query', 'phepchia', 1, 'Tìm thông tin các đơn thuốc (mã đơn thuốc, mã khám bệnh) cấp trong năm 2024 đã được thanh toán và trong chi tiết đơn thuốc có tất cả các thuốc thuộc loại ‘Thuốc dị ứng’.', `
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
                                      AND ct.MaThuoc = t.MaThuoc));`,
          'Phép chia: tập bị chia là các thuốc loại ‘Thuốc dị ứng’; điều kiện trên đơn (năm cấp, đã thanh toán) đặt ở truy vấn ngoài.',
          { alt: [`
SELECT dt.MaDT, dt.MaKB
FROM DONTHUOC dt
JOIN CHITIETDT ct ON ct.MaDT = dt.MaDT
JOIN THUOC t ON t.MaThuoc = ct.MaThuoc
WHERE YEAR(dt.NgayCapThuoc) = 2024 AND dt.TinhTrangDT = N'Đã thanh toán'
  AND t.LoaiThuoc = N'Thuốc dị ứng'
GROUP BY dt.MaDT, dt.MaKB
HAVING COUNT(DISTINCT ct.MaThuoc) = (SELECT COUNT(*) FROM THUOC WHERE LoaiThuoc = N'Thuốc dị ứng');`.trim()] }),
        P('3.4', 'query', 'gomnhom', 1, 'Với mỗi bệnh nhân không có thẻ bảo hiểm y tế, hãy cho biết số lượng đơn thuốc cấp trong năm 2024 đã được thanh toán. Thông tin hiển thị: Mã bệnh nhân, họ tên bệnh nhân, số lượng.', `
SELECT bn.MaBN, bn.HoTenBN, COUNT(dt.MaDT) AS SoLuong
FROM BENHNHAN bn
LEFT JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
LEFT JOIN DONTHUOC dt ON dt.MaKB = kb.MaKB
                     AND YEAR(dt.NgayCapThuoc) = 2024
                     AND dt.TinhTrangDT = N'Đã thanh toán'
WHERE bn.SoBHYT IS NULL
GROUP BY bn.MaBN, bn.HoTenBN;`,
          '“Không có thẻ BHYT” = SoBHYT IS NULL (không viết = NULL). Hai LEFT JOIN liên tiếp để bệnh nhân không có đơn nào vẫn hiện số lượng 0.',
          { alt: [`
SELECT bn.MaBN, bn.HoTenBN,
       (SELECT COUNT(*) FROM KHAMBENH kb JOIN DONTHUOC dt ON dt.MaKB = kb.MaKB
        WHERE kb.MaBN = bn.MaBN AND YEAR(dt.NgayCapThuoc) = 2024
          AND dt.TinhTrangDT = N'Đã thanh toán') AS SoLuong
FROM BENHNHAN bn
WHERE bn.SoBHYT IS NULL;`.trim()] }),
        P('3.5', 'query', 'nhieunhat2', 1, 'Trong các bệnh nhân có số lần khám bệnh ít nhất, tìm bệnh nhân (mã, họ tên) có tổng số tiền đã thanh toán cho các đơn thuốc cấp trong năm 2024 ít hơn 100,000 VNĐ.', `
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
         AND YEAR(dt.NgayCapThuoc) = 2024) < 100000;`,
          'Bẫy “ít hơn”: bệnh nhân chưa thanh toán đơn nào có tổng = 0 < 100,000 nên phải có mặt. Nếu viết JOIN DONTHUOC + GROUP BY + HAVING SUM(...) < 100000 thì người đó bị JOIN loại từ đầu → thiếu dòng. Dùng truy vấn con với ISNULL(SUM(...), 0) như trên.'),
      ],
    }),

    /* ===================== 2024-2025 · Đề 302 ===================== */
    Object.assign({ id: '2425-302', ma: 'Đề 302', schema: 'qlkb' }, H2425, {
      ghiChu: ['Đề in kiểu của CCCD là “nvachar(12)” – lời giải hiểu là nvarchar(12).'],
      parts: [
        D1(3, QLKB_Q1, DDL.qlkb, NOTE_DDL + ' CHITIETDT có khóa chính gồm 2 cột (MaDT, MaThuoc).'),
        P('2.1', 'rbtv', 'check', 0.5, 'Thời gian tái khám của khám bệnh có giá trị từ 0 đến 365 ngày.',
          CHK('KHAMBENH', 'CK_KHAMBENH_TaiKham', 'TaiKham BETWEEN 0 AND 365'), NOTE_CHK + '“Từ 0 đến 365” lấy cả hai biên.', {
            tests: [
              T(`UPDATE KHAMBENH SET TaiKham = 365 WHERE MaKB = 'KB01';\nSELECT MaKB, TaiKham FROM KHAMBENH WHERE MaKB = 'KB01';`, { kq: 'Sửa được (đúng biên 365).' }),
              FAIL(`UPDATE KHAMBENH SET TaiKham = 400 WHERE MaKB = 'KB01';`),
            ],
          }),
        P('2.2', 'rbtv', 'check', 0.5, 'Đơn vị tính của thuốc chỉ nhận một trong các giá trị ‘viên’, ‘hộp’, ‘lọ’, ‘vỉ’.',
          CHK('THUOC', 'CK_THUOC_DVT', `DVT IN (N'viên', N'hộp', N'lọ', N'vỉ')`),
          NOTE_CHK + 'Đề cho 4 giá trị (mô tả lược đồ chỉ ghi 3) – làm theo câu hỏi.', {
            tests: [
              T(`INSERT INTO THUOC VALUES ('T99', N'Vitamin C', N'Vitamin', N'vỉ', 12000);\nSELECT MaThuoc, DVT FROM THUOC WHERE MaThuoc = 'T99';`, { kq: 'Thêm được.' }),
              FAIL(`INSERT INTO THUOC VALUES ('T98', N'Vitamin C', N'Vitamin', N'gói', 12000);`),
            ],
          }),
        P('2.3', 'rbtv', 'capnhat', 1, 'Trị giá của đơn thuốc (TriGiaDT) được tính bằng tổng thành tiền (ThanhTien) của các chi tiết thuộc đơn thuốc đó. Hãy viết trigger để tạo ràng buộc trên cho thao tác xóa một chi tiết đơn thuốc.',
          TRG_TRIGIA('trg_CTDT_Xoa_TriGiaDT', 'DELETE', 'deleted'), NOTE_CN.replace('các phiếu', 'các đơn thuốc').replace('phiếu không còn', 'đơn không còn') + ' Với thao tác xóa, các dòng vừa xóa nằm trong bảng deleted.', {
            tests: [
              T(`DELETE FROM CHITIETDT WHERE MaDT = 'DT01' AND MaThuoc = 'T07';\nSELECT MaDT, TriGiaDT, TongTienTT FROM DONTHUOC WHERE MaDT = 'DT01';`,
                { expect: ['DT01|45000.0000|13500.0000'], kq: 'DT01: TriGiaDT 105,000 → 45,000; BHYT trả 70% nên TongTienTT = 13,500.' }),
              T(`DELETE FROM CHITIETDT WHERE MaDT = 'DT14';   -- xóa hết chi tiết của đơn\nSELECT MaDT, CAST(TriGiaDT AS int) AS TriGiaDT, CAST(TongTienTT AS int) AS TongTienTT FROM DONTHUOC WHERE MaDT = 'DT14';`,
                { expect: ['DT14|0|0'], kq: 'Đơn không còn chi tiết: TriGiaDT = 0 (nhờ ISNULL), TongTienTT = 0.' }),
            ],
          }),
        P('3.1', 'query', 'ket', 1, 'Liệt kê thông tin các bệnh nhân (mã, họ tên) có địa chỉ ở ‘Tp.HCM’ cùng thông tin đơn thuốc (mã đơn thuốc, tổng tiền thanh toán) cấp trong năm 2024 của bệnh nhân đó.', `
SELECT bn.MaBN, bn.HoTenBN, dt.MaDT, dt.TongTienTT
FROM BENHNHAN bn
JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
JOIN DONTHUOC dt ON dt.MaKB = kb.MaKB
WHERE bn.DiaChi = N'Tp.HCM'
  AND YEAR(dt.NgayCapThuoc) = 2024;`, 'Đơn thuốc gắn với bệnh nhân qua lần khám: BENHNHAN → KHAMBENH → DONTHUOC. Nếu địa chỉ lưu dạng dài (“Q.1, Tp.HCM”) thì dùng LIKE N\'%Tp.HCM%\'.'),
        P('3.2', 'query', 'taphop', 1, 'Liệt kê các bệnh nhân (mã, họ tên) có tỷ lệ chi phí do bảo hiểm y tế chi trả từ 0.1 trở lên và được khám bởi bác sĩ thuộc cả hai chuyên khoa ‘Nội khoa’ và ‘Tai mũi họng’ trong năm 2024.', `
SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
JOIN BACSI bs ON bs.MaBS = kb.MaBS
WHERE bn.BHYTChiTra >= 0.1 AND bs.ChuyenKhoa = N'Nội khoa' AND YEAR(kb.NgayKham) = 2024
INTERSECT
SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
JOIN BACSI bs ON bs.MaBS = kb.MaBS
WHERE bn.BHYTChiTra >= 0.1 AND bs.ChuyenKhoa = N'Tai mũi họng' AND YEAR(kb.NgayKham) = 2024;`,
          '“Cả hai chuyên khoa” → giao hai tập (đã khám Nội khoa) ∩ (đã khám Tai mũi họng), cả hai đều trong năm 2024. “Từ 0.1 trở lên” lấy cả 0.1.',
          { alt: [`
SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
WHERE bn.BHYTChiTra >= 0.1
  AND bn.MaBN IN (SELECT kb.MaBN FROM KHAMBENH kb JOIN BACSI bs ON bs.MaBS = kb.MaBS
                  WHERE bs.ChuyenKhoa = N'Nội khoa' AND YEAR(kb.NgayKham) = 2024)
  AND bn.MaBN IN (SELECT kb.MaBN FROM KHAMBENH kb JOIN BACSI bs ON bs.MaBS = kb.MaBS
                  WHERE bs.ChuyenKhoa = N'Tai mũi họng' AND YEAR(kb.NgayKham) = 2024);`.trim()] }),
        P('3.3', 'query', 'phepchia', 1, 'Tìm thông tin các thuốc (mã, tên thuốc) thuộc loại ‘Thuốc giảm đau’ có trong chi tiết của tất cả các đơn thuốc cấp vào ngày 01/12/2024 và đã được thanh toán.', `
SELECT t.MaThuoc, t.TenThuoc
FROM THUOC t
WHERE t.LoaiThuoc = N'Thuốc giảm đau'
  AND NOT EXISTS (SELECT *
                  FROM DONTHUOC dt
                  WHERE dt.NgayCapThuoc = '20241201'   -- yyyymmdd
                    AND dt.TinhTrangDT = N'Đã thanh toán'
                    AND NOT EXISTS (SELECT *
                                    FROM CHITIETDT ct
                                    WHERE ct.MaDT = dt.MaDT
                                      AND ct.MaThuoc = t.MaThuoc));`,
          'Tập bị chia là các đơn cấp 01/12/2024 VÀ đã thanh toán – đơn chưa thanh toán cùng ngày không tính.',
          { alt: [`
SELECT t.MaThuoc, t.TenThuoc
FROM THUOC t
JOIN CHITIETDT ct ON ct.MaThuoc = t.MaThuoc
JOIN DONTHUOC dt ON dt.MaDT = ct.MaDT
WHERE t.LoaiThuoc = N'Thuốc giảm đau'
  AND dt.NgayCapThuoc = '20241201' AND dt.TinhTrangDT = N'Đã thanh toán'
GROUP BY t.MaThuoc, t.TenThuoc
HAVING COUNT(DISTINCT dt.MaDT) = (SELECT COUNT(*) FROM DONTHUOC
                                  WHERE NgayCapThuoc = '20241201' AND TinhTrangDT = N'Đã thanh toán');`.trim()] }),
        P('3.4', 'query', 'gomnhom', 1, 'Với mỗi bác sĩ, hãy cho biết số lượt bệnh nhân có thẻ bảo hiểm y tế mà bác sĩ đó đã khám trong năm 2024. Thông tin hiển thị: Mã bác sĩ, họ tên bác sĩ, số lượt.', `
SELECT bs.MaBS, bs.HoTenBS, COUNT(bn.MaBN) AS SoLuot
FROM BACSI bs
LEFT JOIN KHAMBENH kb ON kb.MaBS = bs.MaBS
                     AND YEAR(kb.NgayKham) = 2024
LEFT JOIN BENHNHAN bn ON bn.MaBN = kb.MaBN
                     AND bn.SoBHYT IS NOT NULL
GROUP BY bs.MaBS, bs.HoTenBS;`,
          '“Số lượt” đếm số lần khám (một bệnh nhân khám 2 lần tính 2 lượt), không dùng DISTINCT. COUNT(bn.MaBN) chỉ đếm lần khám có bệnh nhân có thẻ; bác sĩ chưa khám ai vẫn hiện 0.',
          { alt: [`
SELECT bs.MaBS, bs.HoTenBS,
       (SELECT COUNT(*) FROM KHAMBENH kb JOIN BENHNHAN bn ON bn.MaBN = kb.MaBN
        WHERE kb.MaBS = bs.MaBS AND YEAR(kb.NgayKham) = 2024
          AND bn.SoBHYT IS NOT NULL) AS SoLuot
FROM BACSI bs;`.trim()] }),
        P('3.5', 'query', 'nhieunhat2', 1, 'Trong các bệnh nhân có số lần khám bệnh nhiều nhất, tìm bệnh nhân (mã, họ tên) có tổng số tiền đã thanh toán cho các đơn thuốc cấp trong năm 2024 nhiều hơn 250,000 VNĐ.', `
SELECT bn.MaBN, bn.HoTenBN
FROM BENHNHAN bn
JOIN KHAMBENH kb ON kb.MaBN = bn.MaBN
JOIN DONTHUOC dt ON dt.MaKB = kb.MaKB
WHERE dt.TinhTrangDT = N'Đã thanh toán'
  AND YEAR(dt.NgayCapThuoc) = 2024
  AND bn.MaBN IN (SELECT MaBN FROM KHAMBENH
                  GROUP BY MaBN
                  HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM KHAMBENH GROUP BY MaBN))
GROUP BY bn.MaBN, bn.HoTenBN
HAVING SUM(dt.TongTienTT) > 250000;`,
          '“Số lần khám” đếm trên KHAMBENH (mọi năm), còn tổng tiền chỉ tính đơn đã thanh toán cấp năm 2024. “Nhiều hơn” nên ở đây JOIN loại người tổng = 0 là đúng.'),
      ],
    }),

    /* ===================== 2023-2024 · Đề số 2 ===================== */
    {
      id: '2324-2', year: '2023-2024', ma: 'Đề số 2', schema: 'casi', time: 60,
      head: 'Đề thi thực hành · Học kỳ 1, năm học 2023-2024 · Thời gian: 60 phút',
      luat: 'Sinh viên không được phép sử dụng tài liệu - Đề thi gồm có 2 trang',
      sub: '', c2: 'Hiện thực ràng buộc toàn vẹn', c3: 'Thực hiện các câu truy vấn sau:',
      ghiChu: [
        'Đề không đặt tên CSDL – lời giải đặt là QLCASI.',
        'TenSK chỉ là varchar(20) nhưng câu 3d so với tên sân khấu ‘sân vận động Mỹ Đình Hà Nội’ dài 27 ký tự, nên lời giải nới TenSK lên varchar(50).',
        'Câu 3f ghi (MaTG, HoTen) cho ca sĩ – lời giải hiểu là (MaCS, HoTen).',
      ],
      parts: [
        D1(2.5, 'Cài đặt lược đồ CSDL trên, khai báo khóa chính, khóa ngoại.', DDL.casi,
          NOTE_DDL_VARCHAR + ' LICHDIEN có khóa chính gồm 3 cột (NgayDien, MaCS, MaBH). TACGIA tạo trước BAIHAT vì BAIHAT tham chiếu TACGIA.'),
        P('2a', 'rbtv', 'trigger', 0.5, 'Trong cùng một ngày diễn, mỗi ca sĩ phải hát ít nhất 2 bài trở lên.',
          CHECK_TRG('trg_LICHDIEN_It2Bai', 'LICHDIEN', 'INSERT, UPDATE, DELETE',
            `SELECT 1
               FROM (SELECT NgayDien, MaCS FROM inserted
                     UNION
                     SELECT NgayDien, MaCS FROM deleted) x
               WHERE (SELECT COUNT(*)
                      FROM LICHDIEN l
                      WHERE l.NgayDien = x.NgayDien
                        AND l.MaCS = x.MaCS) = 1`, 'Trong một ngày diễn, mỗi ca sĩ phải hát ít nhất 2 bài!'),
          'Ràng buộc trên nhiều dòng của cùng bảng LICHDIEN nên phải dùng trigger, xét mọi cặp (ngày diễn, ca sĩ) bị ảnh hưởng (lấy từ cả inserted và deleted). Vi phạm khi sau thao tác cặp đó còn đúng 1 bài; còn 0 bài (xóa hết lịch ngày đó) vẫn hợp lệ. Hệ quả: muốn thêm lịch diễn mới phải thêm ít nhất 2 bài trong cùng một lệnh INSERT.', {
            bang: [['LICHDIEN', '+', '+', '+ (NgayDien, MaCS)']],
            tests: [
              T(`INSERT INTO LICHDIEN VALUES\n('20240101', 'CS01', 'BH01', 'Hà Nội', 'Nhà hát Lớn'),\n('20240101', 'CS01', 'BH02', 'Hà Nội', 'Nhà hát Lớn');\nSELECT COUNT(*) AS SoBai FROM LICHDIEN WHERE NgayDien = '20240101' AND MaCS = 'CS01';`, { kq: 'Thêm được (2 bài trong một lệnh).' }),
              FAIL(`INSERT INTO LICHDIEN VALUES ('20240202', 'CS02', 'BH01', 'Hà Nội', 'Nhà hát Lớn');`),
              FAIL(`DELETE FROM LICHDIEN   -- CS01 ngày 26/09/2021 chỉ còn 1 bài\nWHERE NgayDien = '20210926' AND MaCS = 'CS01' AND MaBH = 'BH01';`),
            ],
          }),
        P('2b', 'rbtv', 'trigger', 1, 'Ngày diễn của một ca sĩ phải lớn hơn ngày sinh của ca sĩ đó.',
          CHECK_TRG('trg_LICHDIEN_NgayDien', 'LICHDIEN', 'INSERT, UPDATE',
            `SELECT 1
               FROM inserted i
               JOIN CASI cs ON cs.MaCS = i.MaCS
               WHERE i.NgayDien <= cs.NgaySinh`, 'Ngày diễn phải lớn hơn ngày sinh của ca sĩ!') + '\nGO\n' +
          CHECK_TRG('trg_CASI_NgaySinh', 'CASI', 'UPDATE',
            `SELECT 1
               FROM inserted i
               JOIN LICHDIEN l ON l.MaCS = i.MaCS
               WHERE l.NgayDien <= i.NgaySinh`, 'Ca sĩ đã có lịch diễn trước ngày sinh mới!'),
          'Ràng buộc liên thuộc tính – liên quan hệ (LICHDIEN và CASI) nên cần trigger trên cả hai bảng theo bảng tầm ảnh hưởng: thêm/sửa lịch diễn và sửa ngày sinh ca sĩ.', {
            bang: [['CASI', '−', '−', '+ (NgaySinh)'], ['LICHDIEN', '+', '−', '+ (NgayDien, MaCS)']],
            tests: [
              T(`INSERT INTO LICHDIEN VALUES\n('20240301', 'CS05', 'BH01', 'Đà Nẵng', 'Cung Tiên Sơn'),\n('20240301', 'CS05', 'BH03', 'Đà Nẵng', 'Cung Tiên Sơn');\nSELECT COUNT(*) AS SoBai FROM LICHDIEN WHERE NgayDien = '20240301' AND MaCS = 'CS05';`, { kq: 'Thêm được.' }),
              FAIL(`INSERT INTO LICHDIEN VALUES   -- Mỹ Tâm sinh 16/01/1981\n('19800101', 'CS05', 'BH01', 'Đà Nẵng', 'Cung Tiên Sơn'),\n('19800101', 'CS05', 'BH03', 'Đà Nẵng', 'Cung Tiên Sơn');`),
              FAIL(`UPDATE CASI SET NgaySinh = '20220101' WHERE MaCS = 'CS01';`),
            ],
          }),
        P('3a', 'query', 'chon', 1, 'Liệt kê các bài hát (MaBH, TenBH) do nhạc sĩ ‘Trịnh Công Sơn’ sáng tác được biểu diễn trong đêm nhạc ngày ‘26/09/2021’. Kết quả xuất ra theo tên bài hát có thứ tự tăng dần.', `
SELECT DISTINCT bh.MaBH, bh.TenBH
FROM BAIHAT bh
JOIN TACGIA tg ON tg.MaTG = bh.MaTG
JOIN LICHDIEN ld ON ld.MaBH = bh.MaBH
WHERE tg.HoTen = 'Trịnh Công Sơn'
  AND ld.NgayDien = '20210926'   -- yyyymmdd
ORDER BY bh.TenBH ASC;`, 'DISTINCT vì một bài có thể được nhiều ca sĩ hát trong cùng đêm. ORDER BY TenBH ASC theo yêu cầu “tăng dần”.'),
        P('3b', 'query', 'ket', 1, 'Tìm tác giả (MaTG,HoTen) đã sáng tác bài hát ‘Nối vòng tay lớn’ được ca sĩ ‘Tạ Minh Tâm’ trình bày trong đêm nhạc ngày ‘26/09/2021’.', `
SELECT DISTINCT tg.MaTG, tg.HoTen
FROM TACGIA tg
JOIN BAIHAT bh ON bh.MaTG = tg.MaTG
JOIN LICHDIEN ld ON ld.MaBH = bh.MaBH
JOIN CASI cs ON cs.MaCS = ld.MaCS
WHERE bh.TenBH = 'Nối vòng tay lớn'
  AND cs.HoTen = 'Tạ Minh Tâm'
  AND ld.NgayDien = '20210926';`, 'Nối đủ 4 bảng; điều kiện ca sĩ và ngày diễn phải cùng nằm trên một dòng LICHDIEN.'),
        P('3c', 'query', 'gomnhom', 1, 'Thống kê số lượng bài hát trình bày của từng ca sĩ trong đêm nhạc ngày ‘26/09/2021’. Thông tin thống kê gồm: mã ca sĩ, tên ca sĩ và số lượng bài hát trình bày.', `
SELECT cs.MaCS, cs.HoTen, COUNT(ld.MaBH) AS SoLuongBH
FROM CASI cs
JOIN LICHDIEN ld ON ld.MaCS = cs.MaCS
WHERE ld.NgayDien = '20210926'
GROUP BY cs.MaCS, cs.HoTen;`, 'Chỉ thống kê ca sĩ có diễn trong đêm đó nên dùng JOIN thường. GROUP BY đủ các cột không gộp (MaCS, HoTen).'),
        P('3d', 'query', 'taphop', 1, 'Liệt kê ca sĩ (HoTen) trong đêm nhạc ngày ‘22/12/2023’ tại ‘sân vận động Mỹ Đình Hà Nội’ (TenSK) đã trình diễn bài hát của nhạc sĩ ‘Văn Cao’ nhưng không trình diễn bài hát của nhạc sĩ ‘Hoàng Quý’.', `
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
                        AND tg2.HoTen = 'Hoàng Quý');`,
          'Hiệu hai tập trong cùng đêm diễn và cùng sân khấu: tập con NOT IN cũng phải lọc đúng ngày và TenSK. So theo MaCS (không theo HoTen) để không nhầm 2 ca sĩ trùng tên.',
          { alt: [`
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
  AND tg.HoTen = 'Hoàng Quý';`.trim()] }),
        P('3e', 'query', 'phepchia', 1, 'Tìm ca sĩ (HoTen) đã hát tất cả các bài hát do nhạc sĩ ‘Trịnh Công Sơn’ sáng tác sau năm 1990.', `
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
                                      AND ld.MaBH = bh.MaBH));`,
          'Phép chia: tập bị chia là các bài của Trịnh Công Sơn sáng tác sau năm 1990 (YEAR(NgayST) > 1990, tức từ 1991). Không giới hạn ngày diễn.',
          { alt: [`
SELECT cs.HoTen
FROM CASI cs
JOIN LICHDIEN ld ON ld.MaCS = cs.MaCS
JOIN BAIHAT bh ON bh.MaBH = ld.MaBH
JOIN TACGIA tg ON tg.MaTG = bh.MaTG
WHERE tg.HoTen = 'Trịnh Công Sơn' AND YEAR(bh.NgayST) > 1990
GROUP BY cs.MaCS, cs.HoTen
HAVING COUNT(DISTINCT ld.MaBH) = (SELECT COUNT(*) FROM BAIHAT b JOIN TACGIA t ON t.MaTG = b.MaTG
                                  WHERE t.HoTen = 'Trịnh Công Sơn' AND YEAR(b.NgayST) > 1990);`.trim()] }),
        P('3f', 'query', 'nhieunhat', 1, 'Tìm ca sĩ (MaTG,HoTen) đã hát nhiều bài hát nhất của nhạc sĩ ‘Trịnh Công Sơn’.', `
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
                                       GROUP BY ld2.MaCS);`,
          'Một bài hát nhiều đêm khác nhau vẫn chỉ là một bài → COUNT(DISTINCT MaBH). Đếm COUNT(*) sẽ tính trùng và có thể ra sai người. >= ALL giữ được các ca sĩ hòa nhau.',
          { alt: [`
SELECT TOP 1 WITH TIES cs.MaCS, cs.HoTen
FROM CASI cs
JOIN LICHDIEN ld ON ld.MaCS = cs.MaCS
JOIN BAIHAT bh ON bh.MaBH = ld.MaBH
JOIN TACGIA tg ON tg.MaTG = bh.MaTG
WHERE tg.HoTen = 'Trịnh Công Sơn'
GROUP BY cs.MaCS, cs.HoTen
ORDER BY COUNT(DISTINCT ld.MaBH) DESC;`.trim()] }),
      ],
    },

    /* ===================== Tuần 10 · Đề 1 ===================== */
    T10('t10-1', 'Đề 1', 't10d1', [], [
      P('2.1', 'rbtv', 'trigger', 1.5, 'Ngày phát hành sách phải lớn hơn ngày sinh của tác giả.',
        CHECK_TRG('trg_PHATHANH_NgayPH', 'PHATHANH', 'INSERT, UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN TACGIA_SACH ts ON ts.MaSach = i.MaSach
               JOIN TACGIA tg ON tg.MaTG = ts.MaTG
               WHERE i.NgayPH <= tg.NgSinh`, 'Ngày phát hành phải lớn hơn ngày sinh của tác giả!') + '\nGO\n' +
        CHECK_TRG('trg_TACGIA_NgSinh', 'TACGIA', 'UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN TACGIA_SACH ts ON ts.MaTG = i.MaTG
               JOIN PHATHANH ph ON ph.MaSach = ts.MaSach
               WHERE ph.NgayPH <= i.NgSinh`, 'Tác giả đã có sách phát hành trước ngày sinh mới!') + '\nGO\n' +
        CHECK_TRG('trg_TACGIASACH_NgayPH', 'TACGIA_SACH', 'INSERT, UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN TACGIA tg ON tg.MaTG = i.MaTG
               JOIN PHATHANH ph ON ph.MaSach = i.MaSach
               WHERE ph.NgayPH <= tg.NgSinh`, 'Sách đã phát hành trước ngày sinh của tác giả!'),
        'Ràng buộc liên quan hệ qua 3 bảng (PHATHANH – TACGIA_SACH – TACGIA): sách nối với tác giả qua TACGIA_SACH. Theo bảng tầm ảnh hưởng cần 3 trigger: thêm/sửa phát hành, sửa ngày sinh tác giả, thêm/sửa cặp tác giả – sách.', {
          bang: [['TACGIA', '−', '−', '+ (NgSinh)'], ['TACGIA_SACH', '+', '−', '+ (MaTG, MaSach)'], ['PHATHANH', '+', '−', '+ (NgayPH, MaSach)']],
          tests: [
            T(`INSERT INTO PHATHANH VALUES ('PH90', 'S01', '20240101', 100, 'Trẻ');\nSELECT MaPH, NgayPH FROM PHATHANH WHERE MaPH = 'PH90';`, { kq: 'Thêm được.' }),
            FAIL(`INSERT INTO PHATHANH VALUES ('PH91', 'S02', '19100101', 100, 'Kim Đồng');   -- Tô Hoài sinh 1920`),
            FAIL(`UPDATE TACGIA SET NgSinh = '20250101' WHERE MaTG = 'TG01';`),
          ],
        }),
      P('2.2', 'rbtv', 'trigger', 1.5, 'Sách thuộc thể loại “Giáo khoa” chỉ do nhà xuất bản “Giáo dục” phát hành.',
        CHECK_TRG('trg_PHATHANH_GiaoKhoa', 'PHATHANH', 'INSERT, UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN SACH s ON s.MaSach = i.MaSach
               WHERE s.TheLoai = 'Giáo khoa'
                 AND i.NhaXuatBan <> 'Giáo dục'`, 'Sách giáo khoa chỉ do NXB Giáo dục phát hành!') + '\nGO\n' +
        CHECK_TRG('trg_SACH_TheLoai', 'SACH', 'UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN PHATHANH ph ON ph.MaSach = i.MaSach
               WHERE i.TheLoai = 'Giáo khoa'
                 AND ph.NhaXuatBan <> 'Giáo dục'`, 'Sách đã được NXB khác phát hành, không thể đổi sang Giáo khoa!'),
        'Ràng buộc liên quan hệ (SACH và PHATHANH): vi phạm khi thêm/sửa một lần phát hành, hoặc khi đổi thể loại của sách đã phát hành sang ‘Giáo khoa’.', {
          bang: [['SACH', '−', '−', '+ (TheLoai)'], ['PHATHANH', '+', '−', '+ (NhaXuatBan, MaSach)']],
          tests: [
            T(`INSERT INTO PHATHANH VALUES ('PH92', 'S03', '20240101', 100, 'Giáo dục');\nSELECT MaPH, NhaXuatBan FROM PHATHANH WHERE MaPH = 'PH92';`, { kq: 'Thêm được.' }),
            FAIL(`INSERT INTO PHATHANH VALUES ('PH93', 'S03', '20240101', 100, 'Trẻ');`),
            FAIL(`UPDATE SACH SET TheLoai = 'Giáo khoa' WHERE MaSach = 'S01';   -- S01 do NXB Trẻ phát hành`),
          ],
        }),
      P('3.1', 'query', 'ket', 1.5, 'Tìm tác giả (MaTG,HoTen,SoDT) của những quyển sách thuộc thể loại “Văn học” do nhà xuất bản Trẻ phát hành.', `
SELECT DISTINCT tg.MaTG, tg.HoTen, tg.SoDT
FROM TACGIA tg
JOIN TACGIA_SACH ts ON ts.MaTG = tg.MaTG
JOIN SACH s ON s.MaSach = ts.MaSach
JOIN PHATHANH ph ON ph.MaSach = s.MaSach
WHERE s.TheLoai = 'Văn học'
  AND ph.NhaXuatBan = 'Trẻ';`, 'Nối 4 bảng; hai điều kiện (thể loại, NXB) phải cùng đúng trên một quyển sách. DISTINCT vì một sách có thể được phát hành nhiều lần.'),
      P('3.2', 'query', 'nhieunhat', 1.5, 'Tìm nhà xuất bản phát hành nhiều thể loại sách nhất.', `
SELECT ph.NhaXuatBan
FROM PHATHANH ph
JOIN SACH s ON s.MaSach = ph.MaSach
GROUP BY ph.NhaXuatBan
HAVING COUNT(DISTINCT s.TheLoai) >= ALL (SELECT COUNT(DISTINCT s2.TheLoai)
                                         FROM PHATHANH ph2
                                         JOIN SACH s2 ON s2.MaSach = ph2.MaSach
                                         GROUP BY ph2.NhaXuatBan);`,
        'Đếm số thể loại khác nhau → COUNT(DISTINCT TheLoai); đếm COUNT(*) là đếm số lần phát hành, sai ý đề. >= ALL giữ được các NXB hòa nhau.',
        { alt: [`
SELECT TOP 1 WITH TIES ph.NhaXuatBan
FROM PHATHANH ph
JOIN SACH s ON s.MaSach = ph.MaSach
GROUP BY ph.NhaXuatBan
ORDER BY COUNT(DISTINCT s.TheLoai) DESC;`.trim()] }),
      P('3.3', 'query', 'nhieunhat', 1, 'Trong mỗi nhà xuất bản, tìm tác giả (MaTG,HoTen) có số lần phát hành nhiều sách nhất.', `
SELECT ph.NhaXuatBan, tg.MaTG, tg.HoTen
FROM PHATHANH ph
JOIN TACGIA_SACH ts ON ts.MaSach = ph.MaSach
JOIN TACGIA tg ON tg.MaTG = ts.MaTG
GROUP BY ph.NhaXuatBan, tg.MaTG, tg.HoTen
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM PHATHANH ph2
                        JOIN TACGIA_SACH ts2 ON ts2.MaSach = ph2.MaSach
                        WHERE ph2.NhaXuatBan = ph.NhaXuatBan
                        GROUP BY ts2.MaTG);`,
        '“Trong mỗi …” → truy vấn con tương quan: chỉ so với các tác giả của cùng NXB (WHERE ph2.NhaXuatBan = ph.NhaXuatBan). “Số lần phát hành” hiểu là số dòng PHATHANH; nếu hiểu là tổng số lượng in thì đổi COUNT(*) thành SUM(SoLuong) ở cả hai chỗ.'),
    ]),

    /* ===================== Tuần 10 · Đề 2 ===================== */
    T10('t10-2', 'Đề 2', 't10d2', [], [
      P('2.1', 'rbtv', 'check', 1.5, 'Năm sản xuất của xe loại Toyota phải từ năm 2006 trở về sau.',
        CHK('XE', 'CK_XE_Toyota', `LoaiXe <> 'Toyota' OR NamSX >= 2006`),
        NOTE_CHK + 'Dạng “nếu P thì Q” viết thành (NOT P) OR Q: xe không phải Toyota thì không ràng buộc, xe Toyota thì phải từ 2006.', {
          tests: [
            T(`INSERT INTO XE VALUES ('X90', 'Toyota', 4, 2006);\nSELECT MaXe, LoaiXe, NamSX FROM XE WHERE MaXe = 'X90';`, { kq: 'Thêm được (đúng biên 2006).' }),
            T(`INSERT INTO XE VALUES ('X91', 'Kia', 4, 2000);\nSELECT MaXe, LoaiXe, NamSX FROM XE WHERE MaXe = 'X91';`, { kq: 'Thêm được (không phải Toyota).' }),
            FAIL(`INSERT INTO XE VALUES ('X92', 'Toyota', 4, 2005);`),
          ],
        }),
      P('2.2', 'rbtv', 'trigger', 1.5, 'Nhân viên thuộc phòng lái xe “Ngoại thành” chỉ được phân công lái xe loại Toyota.',
        CHECK_TRG('trg_PHANCONG_NgoaiThanh', 'PHANCONG', 'INSERT, UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN NHANVIEN nv ON nv.MaNV = i.MaNV
               JOIN PHONGBAN pb ON pb.MaPhong = nv.MaPhong
               JOIN XE x ON x.MaXe = i.MaXe
               WHERE pb.TenPhong = 'Ngoại thành'
                 AND x.LoaiXe <> 'Toyota'`, 'Nhân viên phòng Ngoại thành chỉ được lái xe Toyota!') + '\nGO\n' +
        CHECK_TRG('trg_XE_LoaiXe', 'XE', 'UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN PHANCONG pc ON pc.MaXe = i.MaXe
               JOIN NHANVIEN nv ON nv.MaNV = pc.MaNV
               JOIN PHONGBAN pb ON pb.MaPhong = nv.MaPhong
               WHERE pb.TenPhong = 'Ngoại thành'
                 AND i.LoaiXe <> 'Toyota'`, 'Xe đang được nhân viên phòng Ngoại thành lái phải là Toyota!') + '\nGO\n' +
        CHECK_TRG('trg_NHANVIEN_MaPhong', 'NHANVIEN', 'UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN PHONGBAN pb ON pb.MaPhong = i.MaPhong
               JOIN PHANCONG pc ON pc.MaNV = i.MaNV
               JOIN XE x ON x.MaXe = pc.MaXe
               WHERE pb.TenPhong = 'Ngoại thành'
                 AND x.LoaiXe <> 'Toyota'`, 'Nhân viên đã lái xe khác Toyota, không chuyển sang phòng Ngoại thành được!') + '\nGO\n' +
        CHECK_TRG('trg_PHONGBAN_TenPhong', 'PHONGBAN', 'UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN NHANVIEN nv ON nv.MaPhong = i.MaPhong
               JOIN PHANCONG pc ON pc.MaNV = nv.MaNV
               JOIN XE x ON x.MaXe = pc.MaXe
               WHERE i.TenPhong = 'Ngoại thành'
                 AND x.LoaiXe <> 'Toyota'`, 'Phòng có nhân viên lái xe khác Toyota, không đổi tên thành Ngoại thành được!'),
        'Ràng buộc liên quan hệ qua 4 bảng. Bảng tầm ảnh hưởng cho thấy 4 thao tác có thể vi phạm: thêm/sửa phân công, sửa loại xe, chuyển phòng nhân viên, đổi tên phòng. Khi đi thi, ít nhất phải có trigger trên PHANCONG; các trigger còn lại giúp ràng buộc đầy đủ.', {
          bang: [['NHANVIEN', '−', '−', '+ (MaPhong)'], ['PHONGBAN', '−', '−', '+ (TenPhong)'], ['XE', '−', '−', '+ (LoaiXe)'], ['PHANCONG', '+', '−', '+ (MaNV, MaXe)']],
          tests: [
            T(`INSERT INTO PHANCONG VALUES ('PC90', 'NV05', 'X02', '20240701', '20240702', 'Long An');\nSELECT MaPC, MaNV, MaXe FROM PHANCONG WHERE MaPC = 'PC90';`, { kq: 'Thêm được (NV05 phòng Ngoại thành lái Toyota).' }),
            FAIL(`INSERT INTO PHANCONG VALUES ('PC91', 'NV05', 'X03', '20240701', '20240702', 'Long An');   -- X03 là Kia`),
            FAIL(`UPDATE XE SET LoaiXe = 'Kia' WHERE MaXe = 'X05';   -- NV05 (Ngoại thành) đang lái X05`),
            FAIL(`UPDATE NHANVIEN SET MaPhong = 'PB02' WHERE MaNV = 'NV07';   -- NV07 từng lái Kia, Ford, Hyundai`),
          ],
        }),
      P('3.1', 'query', 'ket', 1.5, 'Tìm nhân viên (MaNV,HoTen) thuộc phòng lái xe “Nội thành” được phân công lái loại xe Toyota có số chỗ ngồi là 4.', `
SELECT DISTINCT nv.MaNV, nv.HoTen
FROM NHANVIEN nv
JOIN PHONGBAN pb ON pb.MaPhong = nv.MaPhong
JOIN PHANCONG pc ON pc.MaNV = nv.MaNV
JOIN XE x ON x.MaXe = pc.MaXe
WHERE pb.TenPhong = 'Nội thành'
  AND x.LoaiXe = 'Toyota'
  AND x.SoChoNgoi = 4;`, 'Lọc theo tên phòng (đề cho tên “Nội thành”, không cho mã). Loại xe và số chỗ phải đúng trên cùng một chiếc xe.'),
      P('3.2', 'query', 'phepchia', 1.5, 'Tìm nhân viên(MANV,HoTen) là trưởng phòng được phân công lái tất cả các loại xe.', `
SELECT nv.MaNV, nv.HoTen
FROM NHANVIEN nv
WHERE nv.MaNV IN (SELECT TruongPhong FROM PHONGBAN)
  AND NOT EXISTS (SELECT *
                  FROM XE x
                  WHERE NOT EXISTS (SELECT *
                                    FROM PHANCONG pc
                                    JOIN XE x2 ON x2.MaXe = pc.MaXe
                                    WHERE pc.MaNV = nv.MaNV
                                      AND x2.LoaiXe = x.LoaiXe));`,
        '“Tất cả các loại xe” chia theo LoaiXe (Toyota, Kia…), không phải theo từng chiếc: nhân viên chỉ cần lái ít nhất một xe của mỗi loại. Nếu hiểu là mọi chiếc xe thì so ct.MaXe = x.MaXe.',
        { alt: [`
SELECT nv.MaNV, nv.HoTen
FROM NHANVIEN nv
JOIN PHONGBAN pb ON pb.TruongPhong = nv.MaNV
JOIN PHANCONG pc ON pc.MaNV = nv.MaNV
JOIN XE x ON x.MaXe = pc.MaXe
GROUP BY nv.MaNV, nv.HoTen
HAVING COUNT(DISTINCT x.LoaiXe) = (SELECT COUNT(DISTINCT LoaiXe) FROM XE);`.trim()] }),
      P('3.3', 'query', 'nhieunhat', 1, 'Trong mỗi phòng ban,tìm nhân viên (MaNV,HoTen) được phân công lái ít nhất loại xe Toyota.', `
SELECT nv.MaPhong, nv.MaNV, nv.HoTen
FROM NHANVIEN nv
JOIN PHANCONG pc ON pc.MaNV = nv.MaNV
JOIN XE x ON x.MaXe = pc.MaXe
WHERE x.LoaiXe = 'Toyota'
GROUP BY nv.MaPhong, nv.MaNV, nv.HoTen
HAVING COUNT(*) <= ALL (SELECT COUNT(*)
                        FROM NHANVIEN nv2
                        JOIN PHANCONG pc2 ON pc2.MaNV = nv2.MaNV
                        JOIN XE x2 ON x2.MaXe = pc2.MaXe
                        WHERE x2.LoaiXe = 'Toyota'
                          AND nv2.MaPhong = nv.MaPhong
                        GROUP BY nv2.MaNV);`,
        'Hiểu là: trong mỗi phòng, nhân viên có số lần được phân công lái Toyota ít nhất (chỉ xét người đã lái Toyota ít nhất 1 lần). Nếu tính cả người chưa lái Toyota (0 lần) thì phải LEFT JOIN và người 0 lần sẽ là “ít nhất” – nên ghi rõ cách hiểu khi làm bài.'),
    ]),

    /* ===================== Tuần 10 · Đề 3 ===================== */
    T10('t10-3', 'Đề 3', 't10d3', [
      'Lược đồ của đề ghi PHIEUTHUE(MaPM, …, SoSachMuon) và CHITIET_PM(MaPM, MaSach), còn bảng kiểu dữ liệu ghi MaPT, SoSachThue và CHITIET_PT. Lời giải dùng tên theo bảng kiểu dữ liệu.',
    ], [
      P('2.1', 'rbtv', 'check', 1.5, 'Mỗi lần thuê sách, độc giả không được thuê quá 10 ngày.',
        CHK('PHIEUTHUE', 'CK_PHIEUTHUE_10Ngay', 'DATEDIFF(day, NgayThue, NgayTra) <= 10'),
        NOTE_CHK + 'DATEDIFF(day, NgayThue, NgayTra) là số ngày từ ngày thuê tới ngày trả. Phiếu chưa trả (NgayTra NULL) cho kết quả NULL nên CHECK vẫn cho qua.', {
          tests: [
            T(`INSERT INTO PHIEUTHUE VALUES ('PT90', 'DG01', '20240101', '20240111', 0);   -- đúng 10 ngày\nSELECT MaPT, DATEDIFF(day, NgayThue, NgayTra) AS SoNgay FROM PHIEUTHUE WHERE MaPT = 'PT90';`, { kq: 'Thêm được (10 ngày).' }),
            FAIL(`INSERT INTO PHIEUTHUE VALUES ('PT91', 'DG01', '20240101', '20240112', 0);   -- 11 ngày`),
          ],
        }),
      P('2.2', 'rbtv', 'capnhat', 1.5, 'Số sách thuê trong bảng phiếu thuê bằng tổng số lần thuê sách có trong bảng chi tiết phiếu thuê.', `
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
` + CHECK_TRG('trg_PHIEUTHUE_SoSachThue', 'PHIEUTHUE', 'INSERT, UPDATE',
        `SELECT 1
               FROM inserted i
               WHERE i.SoSachThue <> (SELECT COUNT(*)
                                      FROM CHITIET_PT c
                                      WHERE c.MaPT = i.MaPT)`, 'SoSachThue phải bằng số sách trong chi tiết phiếu thuê!'),
        'Thuộc tính tổng hợp (đếm) → trigger trên CHITIET_PT tự tính lại; dùng UNION inserted với deleted để đúng cho cả thêm, xóa và sửa (sửa MaPT làm thay đổi 2 phiếu). Trigger (2) chặn việc sửa tay SoSachThue. Phiếu mới thêm chưa có chi tiết thì SoSachThue phải là 0.', {
          bang: [['PHIEUTHUE', '+', '−', '+ (SoSachThue)'], ['CHITIET_PT', '+', '+', '+ (MaPT)']],
          tests: [
            T(`INSERT INTO CHITIET_PT VALUES ('PT02', 'S03');\nSELECT MaPT, SoSachThue FROM PHIEUTHUE WHERE MaPT = 'PT02';`, { expect: ['PT02|2'], kq: 'PT02: SoSachThue 1 → 2.' }),
            T(`DELETE FROM CHITIET_PT WHERE MaPT = 'PT01' AND MaSach = 'S03';\nSELECT MaPT, SoSachThue FROM PHIEUTHUE WHERE MaPT = 'PT01';`, { expect: ['PT01|1'], kq: 'PT01: SoSachThue 2 → 1.' }),
            FAIL(`UPDATE PHIEUTHUE SET SoSachThue = 5 WHERE MaPT = 'PT01';   -- PT01 chỉ có 2 sách`),
          ],
        }),
      P('3.1', 'query', 'ket', 1.5, 'Tìm các độc giả (MaDG,HoTen) đã thuê sách thuộc thể loại “Tin học” trong năm 2007.', `
SELECT DISTINCT dg.MaDG, dg.HoTen
FROM DOCGIA dg
JOIN PHIEUTHUE pt ON pt.MaDG = dg.MaDG
JOIN CHITIET_PT ct ON ct.MaPT = pt.MaPT
JOIN SACH s ON s.MaSach = ct.MaSach
WHERE s.TheLoai = 'Tin học'
  AND YEAR(pt.NgayThue) = 2007;`, '“Thuê trong năm 2007” xét theo ngày thuê. DISTINCT vì một độc giả có thể thuê nhiều sách Tin học.'),
      P('3.2', 'query', 'nhieunhat', 1.5, 'Tìm các độc giả (MaDG,HoTen) đã thuê nhiều thể loại sách nhất.', `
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
                                         GROUP BY pt2.MaDG);`,
        'Đếm số thể loại khác nhau → COUNT(DISTINCT TheLoai). >= ALL giữ được các độc giả hòa nhau.',
        { alt: [`
SELECT TOP 1 WITH TIES dg.MaDG, dg.HoTen
FROM DOCGIA dg
JOIN PHIEUTHUE pt ON pt.MaDG = dg.MaDG
JOIN CHITIET_PT ct ON ct.MaPT = pt.MaPT
JOIN SACH s ON s.MaSach = ct.MaSach
GROUP BY dg.MaDG, dg.HoTen
ORDER BY COUNT(DISTINCT s.TheLoai) DESC;`.trim()] }),
      P('3.3', 'query', 'nhieunhat', 1, 'Trong mỗi thể loại sách, cho biết tên sách được thuê nhiều nhất.', `
SELECT s.TheLoai, s.TenSach
FROM SACH s
JOIN CHITIET_PT ct ON ct.MaSach = s.MaSach
GROUP BY s.TheLoai, s.MaSach, s.TenSach
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM SACH s2
                        JOIN CHITIET_PT ct2 ON ct2.MaSach = s2.MaSach
                        WHERE s2.TheLoai = s.TheLoai
                        GROUP BY s2.MaSach);`,
        'Truy vấn con tương quan theo thể loại. GROUP BY thêm MaSach để hai sách trùng tên không bị gộp làm một.'),
    ]),

    /* ===================== Tuần 10 · Đề 4 ===================== */
    T10('t10-4', 'Đề 4', 't10d4', [
      'Lược đồ của đề ghi PHIEUTHUE(MaPM, …, Soluongmuon) và CHITIET_PM(MaPM, MaBD), còn bảng kiểu dữ liệu ghi MaPT và Soluongthue (và diễn giải MaKH là “Mã độc giả”). Lời giải dùng tên theo bảng kiểu dữ liệu.',
      'Câu 3.1, 3.2 ghi (MaDG, HoTen) cho khách hàng – lời giải hiểu là (MaKH, HoTen).',
    ], [
      P('2.1', 'rbtv', 'check', 1.5, 'Thể loại băng đĩa chỉ thuộc các thể loại sau “ca nhạc”, “phim hành động”, “phim tình cảm”, “phim hoạt hình”.',
        CHK('BANG_DIA', 'CK_BANGDIA_TheLoai', `TheLoai IN ('ca nhạc', 'phim hành động', 'phim tình cảm', 'phim hoạt hình')`),
        NOTE_CHK + 'Collation CI (không phân biệt hoa thường) nên ‘Phim tình cảm’ cũng được chấp nhận.', {
          tests: [
            T(`INSERT INTO BANG_DIA VALUES ('BD90', 'Thúy Nga 99', 'ca nhạc');\nSELECT MaBD, TheLoai FROM BANG_DIA WHERE MaBD = 'BD90';`, { kq: 'Thêm được.' }),
            FAIL(`INSERT INTO BANG_DIA VALUES ('BD91', 'Ma da', 'phim kinh dị');`),
          ],
        }),
      P('2.2', 'rbtv', 'trigger', 1.5, 'Chỉ những khách hàng thuộc loại VIP mới được thuê với số lượng băng đĩa trên 5.',
        CHECK_TRG('trg_PHIEUTHUE_VIP', 'PHIEUTHUE', 'INSERT, UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN KHACHHANG kh ON kh.MaKH = i.MaKH
               WHERE i.Soluongthue > 5
                 AND ISNULL(kh.LoaiKH, '') <> 'VIP'`, 'Chỉ khách VIP mới được thuê trên 5 băng đĩa!') + '\nGO\n' +
        CHECK_TRG('trg_KHACHHANG_LoaiKH', 'KHACHHANG', 'UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN PHIEUTHUE pt ON pt.MaKH = i.MaKH
               WHERE pt.Soluongthue > 5
                 AND ISNULL(i.LoaiKH, '') <> 'VIP'`, 'Khách đã có phiếu thuê trên 5 băng đĩa, không hạ khỏi VIP được!'),
        'Ràng buộc liên quan hệ (KHACHHANG và PHIEUTHUE): vi phạm khi thêm/sửa phiếu thuê, hoặc khi hạ loại một khách đã từng thuê trên 5 đĩa. ISNULL để khách chưa có loại cũng bị chặn.', {
          bang: [['KHACHHANG', '−', '−', '+ (LoaiKH)'], ['PHIEUTHUE', '+', '−', '+ (Soluongthue, MaKH)']],
          tests: [
            T(`INSERT INTO PHIEUTHUE VALUES ('PT90', 'KH01', '20240701', '20240705', 6);\nSELECT MaPT, MaKH, Soluongthue FROM PHIEUTHUE WHERE MaPT = 'PT90';`, { kq: 'Thêm được (KH01 là VIP).' }),
            FAIL(`INSERT INTO PHIEUTHUE VALUES ('PT91', 'KH02', '20240701', '20240705', 6);   -- KH02 loại Thường`),
            FAIL(`UPDATE KHACHHANG SET LoaiKH = 'Thường' WHERE MaKH = 'KH01';   -- KH01 có phiếu 6 đĩa`),
          ],
        }),
      P('3.1', 'query', 'ket', 1.5, 'Tìm các khách hàng (MaDG,HoTen) đã thuê băng đĩa thuộc thể loại phim “Tình cảm” có số lượng thuê lớn hơn 3.', `
SELECT DISTINCT kh.MaKH, kh.HoTen
FROM KHACHHANG kh
JOIN PHIEUTHUE pt ON pt.MaKH = kh.MaKH
JOIN CHITIET_PM ct ON ct.MaPT = pt.MaPT
JOIN BANG_DIA bd ON bd.MaBD = ct.MaBD
WHERE bd.TheLoai = 'phim tình cảm'
  AND pt.Soluongthue > 3;`, 'Thể loại lưu đúng như câu 2.1 (‘phim tình cảm’). “Số lượng thuê lớn hơn 3” xét trên phiếu thuê có chứa đĩa phim tình cảm.'),
      P('3.2', 'query', 'nhieunhat', 1.5, 'Tìm các khách hàng(MaDG,HoTen) thuộc loại VIP đã thuê nhiều băng đĩa nhất.', `
SELECT kh.MaKH, kh.HoTen
FROM KHACHHANG kh
JOIN PHIEUTHUE pt ON pt.MaKH = kh.MaKH
WHERE kh.LoaiKH = 'VIP'
GROUP BY kh.MaKH, kh.HoTen
HAVING SUM(pt.Soluongthue) >= ALL (SELECT SUM(pt2.Soluongthue)
                                   FROM PHIEUTHUE pt2
                                   JOIN KHACHHANG kh2 ON kh2.MaKH = pt2.MaKH
                                   WHERE kh2.LoaiKH = 'VIP'
                                   GROUP BY pt2.MaKH);`,
        'Tổng số đĩa của mỗi khách = SUM(Soluongthue) trên các phiếu (một khách có nhiều phiếu). Tập so sánh trong >= ALL cũng chỉ gồm khách VIP.',
        { alt: [`
SELECT kh.MaKH, kh.HoTen
FROM KHACHHANG kh
JOIN PHIEUTHUE pt ON pt.MaKH = kh.MaKH
JOIN CHITIET_PM ct ON ct.MaPT = pt.MaPT
WHERE kh.LoaiKH = 'VIP'
GROUP BY kh.MaKH, kh.HoTen
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM PHIEUTHUE pt2
                        JOIN CHITIET_PM ct2 ON ct2.MaPT = pt2.MaPT
                        JOIN KHACHHANG kh2 ON kh2.MaKH = pt2.MaKH
                        WHERE kh2.LoaiKH = 'VIP'
                        GROUP BY pt2.MaKH);`.trim()] }),
      P('3.3', 'query', 'nhieunhat', 1, 'Trong mỗi thể loại băng đĩa, cho biết tên khách hàng nào đã thuê nhiều băng đĩa nhất.', `
SELECT bd.TheLoai, kh.HoTen
FROM KHACHHANG kh
JOIN PHIEUTHUE pt ON pt.MaKH = kh.MaKH
JOIN CHITIET_PM ct ON ct.MaPT = pt.MaPT
JOIN BANG_DIA bd ON bd.MaBD = ct.MaBD
GROUP BY bd.TheLoai, kh.MaKH, kh.HoTen
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM PHIEUTHUE pt2
                        JOIN CHITIET_PM ct2 ON ct2.MaPT = pt2.MaPT
                        JOIN BANG_DIA bd2 ON bd2.MaBD = ct2.MaBD
                        WHERE bd2.TheLoai = bd.TheLoai
                        GROUP BY pt2.MaKH);`,
        'Đếm số đĩa của thể loại đó mà mỗi khách đã thuê (dòng CHITIET_PM), so với các khách khác trong cùng thể loại. GROUP BY có MaKH để hai khách trùng tên không bị gộp.'),
    ]),
  ];

  // Đề Tuần 10: phần chung (thời gian, câu 1) + phần riêng
  function T10(id, ma, schema, ghiChu, rest) {
    const S = SCHEMAS_TH[schema];
    return {
      id, ma, schema, year: 'Bài thực hành số 10', time: 60,
      head: `Thi thực hành – ĐỀ 0${ma.slice(-1)} · Môn: Cơ sở dữ liệu · Thời gian: 60 phút`,
      luat: 'Sinh viên được phép sử dụng tài liệu – Đề thi gồm có 1 trang',
      sub: 'Dùng SQL Server thực hiện các công việc sau:',
      c2: 'Hiện thực các ràng buộc toàn vẹn sau:', c3: 'Viết các câu lệnh SQL thực hiện các câu truy vấn sau:',
      ghiChu: ['Đề mẫu trong Bài thực hành số 10 (“Một số đề thi mẫu các năm trước”). Đề không đặt tên CSDL – lời giải đặt là ' + S.db + '.'].concat(ghiChu),
      parts: [D1(3, 'Viết các câu lệnh SQL tạo các quan hệ trên với các kiểu dữ liệu mô tả trong bảng sau (tạo các ràng buộc khóa chính, khóa ngoại tương ứng):', DDL[schema],
        NOTE_DDL_VARCHAR + (schema === 't10d2' ? ' NHANVIEN và PHONGBAN tham chiếu vòng nhau nên khóa ngoại TruongPhong được thêm sau bằng ALTER TABLE; khi nhập liệu cũng phải thêm phòng (TruongPhong = NULL) → thêm nhân viên → cập nhật trưởng phòng.' : ''))].concat(rest),
    };
  }
  function TRIGIA_301() { return TRG_TRIGIA('trg_CTDT_Them_TriGiaDT', 'INSERT', 'inserted'); }

  for (const e of EXAMS_TH) {
    const S = SCHEMAS_TH[e.schema];
    e.schemaText = S.ten + '\n' + S.rels.map(r => `${r.ten} (${r.attrs.map(a => r.pk.includes(a[0]) ? a[0] + '*' : a[0]).join(', ')})`).join('\n');
    e.ghiChu = e.ghiChu || [];
  }

  // Gợi ý chia điểm (tự đề xuất, không phải barem chính thức): [ý, tỉ lệ trên điểm của câu]
  const BAREM_TH = {
    ddl: { ten: 'Tạo CSDL, bảng, khóa', y: [['Tạo CSDL và chuyển sang CSDL đó (CREATE DATABASE, USE)', 0.2], ['Đủ bảng, đúng tên cột và kiểu dữ liệu như bảng mô tả', 0.4], ['Khai báo đúng khóa chính (kể cả khóa gồm nhiều cột)', 0.2], ['Khai báo đúng khóa ngoại, bảng cha tạo trước bảng con', 0.2]] },
    check: { ten: 'Ràng buộc CHECK', y: [['Đặt CHECK đúng bảng, đúng cột (ALTER TABLE … ADD CONSTRAINT … CHECK)', 0.5], ['Điều kiện đúng: đủ giá trị, đúng biên (BETWEEN / IN / <=), chuỗi đúng kiểu', 0.5]] },
    trigger: { ten: 'Trigger kiểm tra', y: [['Bắt đúng bảng và thao tác có thể vi phạm (theo bảng tầm ảnh hưởng)', 0.25], ['Điều kiện vi phạm đúng: nối inserted với các bảng liên quan', 0.5], ['ROLLBACK TRANSACTION + thông báo lỗi khi vi phạm', 0.25]] },
    capnhat: { ten: 'Trigger cập nhật thuộc tính tổng hợp', y: [['Trigger trên đúng bảng chi tiết, đúng thao tác (inserted / deleted)', 0.25], ['Tính lại đúng giá trị (SUM / COUNT, ISNULL khi không còn chi tiết)', 0.5], ['Chỉ cập nhật các dòng cha bị ảnh hưởng', 0.25]] },
    chon: { ten: 'Truy vấn + sắp xếp', y: [['Đủ bảng cần nối, đúng cột hiển thị', 0.25], ['Điều kiện WHERE đúng (ngày, chuỗi)', 0.5], ['ORDER BY đúng cột, đúng chiều', 0.25]] },
    ket: { ten: 'Kết nhiều bảng', y: [['Đủ bảng cần nối, điều kiện nối đúng khóa ngoại', 0.5], ['Điều kiện lọc đúng (năm, chuỗi, ngưỡng)', 0.25], ['Đúng cột hiển thị (+ DISTINCT nếu cần)', 0.25]] },
    gomnhom: { ten: 'Gom nhóm / thống kê', y: [['Nối bảng + điều kiện lọc đúng', 0.25], ['GROUP BY đủ các cột không gộp trong SELECT', 0.25], ['Hàm gộp đúng (COUNT / SUM, có DISTINCT khi cần)', 0.25], ['Giữ được nhóm có giá trị 0 khi đề nói “với mỗi …” (LEFT JOIN)', 0.25]] },
    taphop: { ten: 'Hiệu / giao (nhưng không, cả hai)', y: [['Tập thứ nhất đúng', 0.5], ['Tập thứ hai + phép trừ/giao đúng (NOT IN, NOT EXISTS, EXCEPT, INTERSECT)', 0.5]] },
    phepchia: { ten: 'Phép chia (“tất cả”)', y: [['Xác định đúng tập bị chia (tập “tất cả”)', 0.25], ['Hai tầng NOT EXISTS (hoặc GROUP BY + HAVING COUNT = tổng)', 0.5], ['Liên kết đúng giữa truy vấn ngoài và trong', 0.25]] },
    nhieunhat: { ten: 'Nhiều nhất / ít nhất', y: [['Gom nhóm + đếm đúng', 0.5], ['So với >= ALL / <= ALL (hoặc TOP 1 WITH TIES), không bỏ sót người hòa', 0.5]] },
    nhieunhat2: { ten: 'Nhiều/ít nhất + điều kiện tổng', y: [['Tìm đúng nhóm nhiều / ít nhất (>= ALL / <= ALL)', 0.5], ['Tính tổng và lọc ngưỡng trên nhóm đó (HAVING SUM … hoặc truy vấn con)', 0.5]] },
  };

  // TH_MAU: mẫu viết RBTV dùng lại trong assets/bank-gen.js (câu tự soạn cho gen đề)
  const X = { SCHEMAS_TH, EXAMS_TH, BAREM_TH, TH_MAU: { CHECK_TRG, T, FAIL, CHK, NOTE_CHK } };
  if (typeof module !== 'undefined' && module.exports) module.exports = X;
  else Object.assign(root, X);
})(typeof window !== 'undefined' ? window : globalThis);
