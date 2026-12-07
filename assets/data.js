// Dữ liệu CSDL QLCF (trạng thái sau Câu 4 của đề tổng hợp) – lấy trực tiếp từ SQL Server.
window.DB = {
 "NHANVIEN": {
  "cols": [
   "MaNV",
   "HoTen",
   "GioiTinh",
   "NgaySinh",
   "NgayVL",
   "ChucVu",
   "Luong",
   "MaQL"
  ],
  "rows": [
   [
    "NV01",
    "Nguyễn Văn An",
    "Nam",
    "1985-03-15",
    "2020-01-10",
    "Quản lý",
    15000000,
    null
   ],
   [
    "NV02",
    "Trần Thị Bích",
    "Nữ",
    "1998-07-22",
    "2021-05-01",
    "Thu ngân",
    8000000,
    "NV01"
   ],
   [
    "NV03",
    "Lê Hoàng Cường",
    "Nam",
    "2000-11-05",
    "2022-03-15",
    "Pha chế",
    9000000,
    "NV01"
   ],
   [
    "NV04",
    "Phạm Thu Dung",
    "Nữ",
    "2002-01-30",
    "2023-06-01",
    "Phục vụ",
    6500000,
    "NV02"
   ],
   [
    "NV05",
    "Võ Minh Em",
    "Nam",
    "2003-09-09",
    "2024-02-20",
    "Phục vụ",
    6000000,
    "NV02"
   ],
   [
    "NV06",
    "Đặng Gia Huy",
    "Nam",
    "2001-12-12",
    "2024-08-01",
    "Pha chế",
    8500000,
    "NV03"
   ]
  ]
 },
 "KHACHHANG": {
  "cols": [
   "MaKH",
   "HoTen",
   "SoDT",
   "NgaySinh",
   "NgayDK",
   "LoaiKH",
   "DiemTL"
  ],
  "rows": [
   [
    "KH01",
    "Nguyễn Minh Khang",
    "0901234567",
    "1995-04-10",
    "2023-01-15",
    "VIP",
    39
   ],
   [
    "KH02",
    "Trần Ngọc Lan",
    "0912345678",
    "2000-08-20",
    "2023-06-10",
    "Thân thiết",
    19
   ],
   [
    "KH03",
    "Lê Thị Mai",
    "0987654321",
    "1999-12-01",
    "2024-02-14",
    "Thân thiết",
    27
   ],
   [
    "KH04",
    "Phạm Quốc Nam",
    "0933111222",
    "1988-05-05",
    "2024-05-20",
    "Thân thiết",
    23
   ],
   [
    "KH05",
    "Hồ Thanh Oanh",
    "0977888999",
    "2002-02-28",
    "2024-09-01",
    "Thường",
    6
   ],
   [
    "KH06",
    "Võ Hải Phong",
    "0868123456",
    "1997-10-10",
    "2025-01-05",
    "Thường",
    11
   ],
   [
    "KH07",
    "Bùi Kim Quyên",
    null,
    "2001-06-06",
    "2025-03-08",
    "Thường",
    0
   ]
  ]
 },
 "MON": {
  "cols": [
   "MaMon",
   "TenMon",
   "LoaiMon",
   "DonGia"
  ],
  "rows": [
   [
    "BN01",
    "Bánh mì que",
    "Bánh",
    15000
   ],
   [
    "BN02",
    "Bánh flan",
    "Bánh",
    18000
   ],
   [
    "CF01",
    "Cà phê đen",
    "Cà phê",
    25000
   ],
   [
    "CF02",
    "Cà phê sữa",
    "Cà phê",
    29000
   ],
   [
    "CF03",
    "Bạc xỉu",
    "Cà phê",
    32000
   ],
   [
    "CF04",
    "Cappuccino",
    "Cà phê",
    45000
   ],
   [
    "SN01",
    "Sinh tố bơ",
    "Sinh tố",
    45000
   ],
   [
    "SN02",
    "Sinh tố xoài",
    "Sinh tố",
    40000
   ],
   [
    "TR01",
    "Trà đào cam sả",
    "Trà",
    39000
   ],
   [
    "TR02",
    "Trà vải",
    "Trà",
    35000
   ],
   [
    "TR03",
    "Trà sữa trân châu",
    "Trà",
    42000
   ]
  ]
 },
 "HOADON": {
  "cols": [
   "SoHD",
   "NgayHD",
   "MaKH",
   "MaNV",
   "TongTien",
   "PTTT",
   "TrangThai"
  ],
  "rows": [
   [
    "HD001",
    "2024-03-05",
    "KH01",
    "NV02",
    97000,
    "Tiền mặt",
    "Đã thanh toán"
   ],
   [
    "HD002",
    "2024-03-18",
    "KH02",
    "NV02",
    55000,
    "Chuyển khoản",
    "Đã thanh toán"
   ],
   [
    "HD003",
    "2024-04-02",
    "KH03",
    "NV04",
    169000,
    "Tiền mặt",
    "Đã thanh toán"
   ],
   [
    "HD004",
    "2024-05-05",
    "KH02",
    "NV03",
    25000,
    "Tiền mặt",
    "Đã thanh toán"
   ],
   [
    "HD005",
    "2024-06-10",
    null,
    "NV04",
    32000,
    "Tiền mặt",
    "Đã thanh toán"
   ],
   [
    "HD006",
    "2024-07-21",
    "KH01",
    "NV05",
    95000,
    "Chuyển khoản",
    "Đã thanh toán"
   ],
   [
    "HD007",
    "2024-08-15",
    "KH04",
    "NV05",
    180000,
    "Tiền mặt",
    "Đã thanh toán"
   ],
   [
    "HD008",
    "2024-10-09",
    "KH02",
    "NV02",
    115000,
    "Chuyển khoản",
    "Đã thanh toán"
   ],
   [
    "HD009",
    "2024-11-20",
    "KH05",
    "NV03",
    68000,
    "Tiền mặt",
    "Đã thanh toán"
   ],
   [
    "HD010",
    "2024-12-24",
    "KH01",
    "NV02",
    169000,
    "Chuyển khoản",
    "Đã thanh toán"
   ],
   [
    "HD011",
    "2024-12-31",
    "KH04",
    "NV04",
    58000,
    "Tiền mặt",
    "Đã thanh toán"
   ],
   [
    "HD012",
    "2025-01-10",
    "KH06",
    "NV05",
    110000,
    "Chuyển khoản",
    "Đã thanh toán"
   ],
   [
    "HD013",
    "2025-01-25",
    "KH01",
    "NV02",
    29000,
    "Tiền mặt",
    "Đã thanh toán"
   ],
   [
    "HD014",
    "2025-02-14",
    "KH03",
    "NV04",
    103000,
    "Chuyển khoản",
    "Đã thanh toán"
   ],
   [
    "HD015",
    "2025-03-08",
    null,
    "NV03",
    90000,
    "Tiền mặt",
    "Chưa thanh toán"
   ],
   [
    "HD016",
    "2025-04-01",
    "KH02",
    "NV05",
    65000,
    "Chuyển khoản",
    "Chưa thanh toán"
   ]
  ]
 },
 "CTHD": {
  "cols": [
   "SoHD",
   "MaMon",
   "SoLuong",
   "ThanhTien"
  ],
  "rows": [
   [
    "HD001",
    "CF02",
    2,
    58000
   ],
   [
    "HD001",
    "TR01",
    1,
    39000
   ],
   [
    "HD002",
    "BN01",
    2,
    30000
   ],
   [
    "HD002",
    "CF01",
    1,
    25000
   ],
   [
    "HD003",
    "SN01",
    1,
    45000
   ],
   [
    "HD003",
    "SN02",
    1,
    40000
   ],
   [
    "HD003",
    "TR03",
    2,
    84000
   ],
   [
    "HD004",
    "CF01",
    1,
    25000
   ],
   [
    "HD005",
    "CF03",
    1,
    32000
   ],
   [
    "HD006",
    "CF01",
    1,
    25000
   ],
   [
    "HD006",
    "TR02",
    2,
    70000
   ],
   [
    "HD007",
    "BN01",
    3,
    45000
   ],
   [
    "HD007",
    "CF04",
    3,
    135000
   ],
   [
    "HD008",
    "SN02",
    2,
    80000
   ],
   [
    "HD008",
    "TR02",
    1,
    35000
   ],
   [
    "HD009",
    "CF02",
    1,
    29000
   ],
   [
    "HD009",
    "TR01",
    1,
    39000
   ],
   [
    "HD010",
    "SN01",
    1,
    45000
   ],
   [
    "HD010",
    "SN02",
    1,
    40000
   ],
   [
    "HD010",
    "TR03",
    2,
    84000
   ],
   [
    "HD011",
    "CF02",
    2,
    58000
   ],
   [
    "HD012",
    "CF03",
    1,
    32000
   ],
   [
    "HD012",
    "TR01",
    2,
    78000
   ],
   [
    "HD013",
    "CF02",
    1,
    29000
   ],
   [
    "HD014",
    "CF02",
    1,
    29000
   ],
   [
    "HD014",
    "TR01",
    1,
    39000
   ],
   [
    "HD014",
    "TR02",
    1,
    35000
   ],
   [
    "HD015",
    "SN01",
    2,
    90000
   ],
   [
    "HD016",
    "BN01",
    1,
    15000
   ],
   [
    "HD016",
    "CF01",
    2,
    50000
   ]
  ]
 }
};
