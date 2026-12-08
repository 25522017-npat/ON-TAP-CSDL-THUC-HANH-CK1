/* Đề thi lý thuyết cuối kỳ CSDL (Khoa HTTT – UIT) 2020-2025: lược đồ + câu hỏi chép nguyên văn từ đề, lời giải là lời giải tham khảo.
   Lời giải SQL đã chạy thật trên SQL Server với dữ liệu mẫu (build/sql/lt_*.sql). Câu 2 không viết sẵn: trang gọi FD.* để in từng bước. */
(function (root) {
  'use strict';
  const R = (ten, attrs, pk, tanTu) => ({ ten, attrs: attrs.split(', '), pk: pk.split(', '), tanTu });

  const SCHEMAS = {
    benhvien: {
      id: 'benhvien', name: 'Quản lý hồ sơ bệnh án điện tử công dân',
      intro: 'Cho lược đồ cơ sở dữ liệu “Quản lý hồ sơ bệnh án điện tử công dân” có cấu trúc như sau:',
      rels: [
        R('BENHNHAN', 'MABN, HOTEN, NGSINH, CMND, DIACHI, DOITUONG, SLPT', 'MABN',
          'Quan hệ BENHNHAN lưu trữ thông tin của một bệnh nhân, bao gồm: họ tên (HOTEN), ngày sinh (NGSINH), số chứng minh nhân dân/căn cước công dân/hộ chiếu (CMND), địa chỉ (DIACHI), đối tượng (DOITUONG), số lần phẫu thuật (SLPT). Mỗi bệnh nhân được cấp một mã số (MABN).'),
        R('KHAMBENH', 'MAKB, MABN, BENH, BENHKT, BATDAU, KETTHUC, KETLUAN, TAIKHAM', 'MAKB',
          'Quan hệ KHAMBENH chứa các thông tin của việc khám bệnh, bao gồm: mã khám bệnh (MAKB), mã bệnh nhân được khám bệnh (MABN), bệnh chính (BENH), bệnh kèm theo (BENHKT), thời gian bắt đầu việc khám bệnh (BATDAU), thời gian kết thúc việc khám bệnh (KETTHUC), kết luận của bác sĩ (KETLUAN) và ngày hẹn tái khám nếu có (TAIKHAM).'),
        R('PHAUTHUAT', 'MAPT, MAKB, BOPHANPT, LOAIPT, KETQUA', 'MAPT',
          'Quan hệ PHAUTHUAT chứa các thông tin sự kiện phẫu thuật, bao gồm: mã phẫu thuật (MAPT), mã khám bệnh mà bác sĩ kết luận chỉ định phẫu thuật (MAKB), bộ phận cơ thể cần phẫu thuật (BOPHANPT), loại phẫu thuật (LOAIPT) và kết quả ca phẫu thuật (KETQUA).'),
        R('BACSI', 'MABS, HOTEN, NAMSINH, CHUYENMON, KHOA, BENHVIEN', 'MABS',
          'Quan hệ BACSI lưu trữ thông tin các bác sĩ, bao gồm: mã bác sĩ (MABS), họ tên (HOTEN), năm sinh (NAMSINH), chuyên môn (CHUYENMON), khoa (KHOA) và bệnh viện đang công tác (BENHVIEN).'),
        R('PHUTRACH', 'MABS, MAKB, BATDAUPT, KETTHUCPT', 'MABS, MAKB',
          'Quan hệ PHUTRACH lưu trữ thông tin phụ trách khám bệnh của mỗi bác sĩ, bao gồm: mã bác sĩ phụ trách (MABS), mã khám bệnh (MAKB), thời điểm bắt đầu phụ trách (BATDAUPT), thời điểm kết thúc (KETTHUCPT).'),
      ],
      note: 'Ghi chú: Các thuộc tính gạch dưới là các thuộc tính khóa chính.',
    },
    canho: {
      id: 'canho', name: 'Quản lý bán căn hộ trả góp',
      intro: 'Cho lược đồ cơ sở dữ liệu “QUẢN LÝ BÁN CĂN HỘ TRẢ GÓP” như sau:',
      rels: [
        R('KHACHHANG', 'MAKH, TENKH, NGAYSINH, DIACHI, CMND', 'MAKH',
          'Lược đồ quan hệ KHACHHANG mô tả cho những khách hàng đang được quản lý. Mỗi khách hàng được ghi nhận tên khách hàng (TENKH), ngày tháng năm sinh (NGAYSINH), địa chỉ (DIACHI), số chứng minh nhân dân (CMND) và được ấn định một mã số duy nhất (MAKH) để theo dõi.'),
        R('LOAICH', 'MALCH, TENLCH, NHOMCC', 'MALCH',
          'Lược đồ quan hệ LOAICH mô tả thông tin phân loại của căn hộ. Thông tin được ghi nhận bao gồm: mã loại căn hộ (MALCH), tên loại căn hộ (TENLCH, bao gồm: thông thường, studio, shophouse, penthouse, duplex), nhóm chung cư (NHOMCC, bao gồm: cao cấp, trung cấp, bình dân).'),
        R('CANHO', 'MACH, TENCH, MALCH, DIENTICH, VITRI, SOPHONG, GIA', 'MACH',
          'Lược đồ quan hệ CANHO mô tả thông tin các căn hộ đang được bán tại dự án. Mỗi thông tin căn hộ sẽ bao gồm: mã căn hộ (MACH), tên căn hộ (TENCH), mã loại căn hộ (MALCH), diện tích (DIENTICH), vị trí (VITRI), số phòng (SOPHONG), giá bán (GIA).'),
        R('HINHTHUCTG', 'MAHT, TENHT, PHANTRAMTT, LAISUAT, KYHAN', 'MAHT',
          'Lược đồ quan hệ HINHTHUCTG mô tả thông tin hình thức trả góp mà dự án có hỗ trợ. Thông tin hình thức trả góp bao gồm: mã hình thức (MAHT), tên hình thức (TENHT), tỉ lệ phần trăm giá trị căn hộ phải trả trước được tính theo đơn vị % (PHANTRAMTT), lãi suất được tính theo đơn vị %/tháng (LAISUAT), kỳ hạn trả góp theo đơn vị tháng (KYHAN).'),
        R('TRAGOP', 'MATG, MACH, MAKH, MAHT, NGAYMUA, SOTIENTT', 'MATG',
          'Lược đồ quan hệ TRAGOP mô tả thông tin bán trả góp căn hộ cho khách hàng. Thông tin trả góp bao gồm: mã trả góp (MATG), mã căn hộ (MACH), mã khách hàng (MAKH), mã hình thức trả góp (MAHT), ngày mua (NGAYMUA), số tiền phải trả trước (SOTIENTT).'),
      ],
      note: 'Lưu ý: thuộc tính gạch chân là khóa chính',
    },
    nckh: {
      id: 'nckh', name: 'Quản lý nghiên cứu khoa học của UIT',
      intro: 'Cho lược đồ CSDL QUẢN LÝ NGHIÊN CỨU KHOA HỌC của UIT như sau:',
      rels: [
        R('PHONG', 'MaPhong, TenPhong, NhiemVu, MaTrP', 'MaPhong',
          'Lưu trữ thông tin phòng có mã phòng (MaPhong), tên phòng (TenPhong), nhiệm vụ của phòng (NhiemVu) và mã nhân viên quản lý phòng đó (MaTrP). Trưởng phòng của phòng ban phải là nhân viên của trường UIT.'),
        R('NHANVIEN', 'MaNV, HoTen, DiaChi, Email, GioiTinh, SoDT, DanToc, MaPhong', 'MaNV',
          'Lưu trữ thông tin nhân viên có mã nhân viên (MaNV), họ tên (HoTen), địa chỉ (DiaChi), email liên lạc (Email), giới tính (GioiTinh), số điện thoại (SoDT), dân tộc (DanToc) và mã phòng đang làm việc (MaPhong).'),
        R('DETAI', 'MaDT, TenDT, TomTat, LoaiDT, KinhPhi, NgayBD, NgayKT, NghiemThu', 'MaDT',
          'Lưu trữ thông tin đề tài có mã đề tài (MaDT), tên đề tài (TenDT), nội dung tóm tắt (TomTat), loại đề tài (LoaiDT gồm có: A, B, C, D1, D2, D3. Trong đó A, B, C là các loại đề tài cấp ĐHQG-HCM; D1, D2, D3 là các loại đề tài cấp Trường), kinh phí thực hiện (KinhPhi), ngày bắt đầu đề tài, ngày kết thúc đề tài và trạng thái nghiệm thu đề tài (NghiemThu là 1 nếu đã được nghiệm thu, là 0 nếu chưa nghiệm thu. Khi thêm 1 đề tài mới trạng thái nghiệm thu mặc định là 0).'),
        R('THAMGIADT', 'MaNV, MaDT, VaiTroDT, DongGopDT', 'MaNV, MaDT',
          'Lưu trữ thông tin nhân viên tham gia đề tài có mã nhân viên (MaNV), mã đề tài (MaDT), tham gia với vai trò gì (VaiTroDT gồm có: chủ nhiệm, thành viên, thư ký), tỷ lệ % đóng góp vào đề tài (DongGopDT).'),
        R('BAIBAOKH', 'MaBB, TenBB, NhaXB, NgayCN, NgayCB, Hang, LoaiBB, MaDT', 'MaBB',
          'Lưu trữ thông tin bài báo khoa học có mã bài báo (MaBB), tên bài báo (TenBB), nhà xuất bản (NhaXB), ngày chấp nhận bài báo (NgayCN), ngày công bố bài báo (NgayCB), hạng bài báo (Hang, gồm có: A*, A, B, C), loại bài báo (LoaiBB gồm có: tạp chí quốc tế, tạp chí trong nước, hội nghị quốc tế, hội nghị trong nước) và bài báo khoa học là sản phẩm của đề tài nào (MaDT).'),
        R('CONGBOBB', 'MaNV, MaBB, VaiTroBB, DongGopBB', 'MaNV, MaBB',
          'Lưu thông tin nhân viên công bố bài báo khoa học có mã nhân viên (MaNV), mã bài báo (MaBB), tham gia với vai trò gì (VaiTroBB gồm có: tác giả chính, tác giả liên hệ, đồng tác giả) và tỷ lệ % đóng góp vào bài báo (DongGopBB).'),
      ],
      note: 'Lưu ý: thuộc tính gạch chân là khóa chính',
    },
    datve: {
      id: 'datve', name: 'Quản lý đặt vé máy bay nội địa',
      intro: 'Cho lược đồ CSDL “Quản lý đặt vé máy bay nội địa của một hãng hàng không” như sau:',
      rels: [
        R('SANBAY', 'MaSB, TenSB, ThanhPho', 'MaSB',
          'Lưu trữ các thông tin về các sân bay. Mỗi sân bay có MaSB là mã định danh IATA duy nhất trên toàn cầu. TenSB là tên của sân bay. ThanhPho lưu trữ thông tin thành phố mà sân bay tọa lạc.'),
        R('CHUYENBAY', 'SoHieuCB, SBDi, SBDen, SoGioBay, TTKhaiThac', 'SoHieuCB',
          'Lưu trữ thông tin về các chuyến bay. SoHieuCB là số hiệu duy nhất cho mỗi chuyến bay. SBDi và SBDen là mã sân bay đi và sân bay đến, để xác định điểm đi và điểm đến, điểm đi và điểm đến phải khác nhau. SoGioBay thể hiện số giờ bay của chuyến bay. TTKhaiThac là trạng thái khai thác trong tuần của chuyến bay, có thể là “Hằng ngày”, “246”, “357”, “CN”, hoặc “Ngừng khai thác”.'),
        R('LICHBAY', 'MaLB, SoHieuCB, GioDi, GioDen, LoaiMB, SLVeKT, TTLichBay', 'MaLB',
          'Lưu trữ thông tin về lịch bay thực tế của từng chuyến bay. MaLB là mã định danh duy nhất cho mỗi lịch bay. SoHieuCB lưu số hiệu chuyến bay của lịch bay. Trong một ngày, mỗi số hiệu chuyến bay có tối đa một lịch bay. GioDi và GioDen ghi nhận thời gian khởi hành và thời gian đến của lịch bay (thời gian bao gồm: ngày, tháng, năm, giờ, phút, giây). LoaiMB ghi nhận loại máy bay khai thác lịch bay. SLVeKT là số lượng vé khai thác tối đa có thể bán của lịch bay, SLVeKT phải lớn hơn 0. TTLichBay thể hiện tình trạng của lịch bay, có thể là “Chờ cất cánh”, “Đã cất cánh”, “Hoàn thành” hoặc “Hủy lịch bay”.'),
        R('LOAIVE', 'MaLV, MaLB, HangGhe, GiaVe, SLVeToiDa', 'MaLV',
          'Lưu trữ thông tin về các loại vé phát hành cho từng lịch bay. MaLV là mã định danh duy nhất cho mỗi loại vé. MaLB lưu thông tin mã lịch bay của loại vé. HangGhe ghi nhận hạng ghế “Phổ thông”, “Phổ thông tiết kiệm” hoặc “Thương gia”. GiaVe là giá vé mở bán của loại vé. SLVeToiDa là số lượng vé tối đa có thể bán của loại vé, SLVeToiDa phải lớn hơn hoặc bằng 0.'),
        R('THANHVIEN', 'MaTV, TenTV, HoTV, GioiTinh, NgaySinh, Email, SoDT, GiayToTT', 'MaTV',
          'Lưu trữ thông tin cá nhân của khách hàng thành viên. Mỗi khách hàng thành viên được định danh duy nhất bởi MaTV. TenTV, HoTV, GioiTinh, NgaySinh, Email, SoDT lưu thông tin tên, họ, giới tính, ngày sinh, địa chỉ email và số điện thoại của khách hàng thành viên. GiayToTT là thông tin giấy tờ tùy thân của khách hàng thành viên, có thể là số căn cước công dân hoặc số hộ chiếu.'),
        R('DATVE', 'MaDV, MaLB, MaTV, ThoiGianDV, SLVe, TongTienTT, TTDatVe', 'MaDV',
          'Lưu trữ thông tin các lượt đặt vé của khách hàng thành viên. Mỗi lượt đặt vé có một mã MaDV duy nhất để phân biệt. MaLB giúp xác định lịch bay mà lượt đặt vé này thuộc về. MaTV lưu thông tin mã khách hàng thành viên đã đặt vé. ThoiGianDV ghi nhận thời gian đặt vé (bao gồm: ngày, tháng, năm, giờ, phút, giây). SLVe lưu số lượng vé mà khách hàng đã đặt, được tính bằng số lượng các chi tiết đặt vé của mã đặt vé đó. TongTienTT lưu tổng số tiền thanh toán thực tế của lượt đặt vé. TTDatVe thể hiện tình trạng của lượt đặt vé, có thể là “Đã thanh toán” hoặc “Chưa thanh toán” hoặc “Hủy”.'),
        R('CTDV', 'MaCTDV, MaDV, TenHK, HoHK, GioiTinh, NgaySinh, MaLV, GiaVeTT', 'MaCTDV',
          'Lưu trữ thông tin chi tiết đặt vé. Mỗi lượt đặt vé có thể có nhiều chi tiết đặt vé, mỗi chi tiết đặt vé lưu lại các thông tin vé của hành khách trong lượt đặt vé đó. Mỗi chi tiết đặt vé có một mã định danh duy nhất MaCTDV. MaDV là mã đặt vé mà chi tiết đặt vé này thuộc về. TenHK, HoHK, GioiTinh, NgaySinh là thông tin tên, họ, giới tính và ngày sinh của hành khách. MaLV ghi nhận mã loại vé của chi tiết đặt vé. GiaVeTT thể hiện giá vé thực tế của chi tiết đặt vé khi thanh toán. Lưu ý: Mỗi chi tiết của lượt đặt vé chỉ được đặt một trong các loại vé của lịch bay mà lượt đặt vé đó đã đặt.'),
      ],
      note: '',
    },
  };
  for (const s of Object.values(SCHEMAS))
    s.text = s.rels.map(r => `${r.ten} (${r.attrs.join(', ')})\nTân từ: ${r.tanTu}`).join('\n') + (s.note ? '\n' + s.note : '');

  /* Gợi ý chia điểm theo dạng câu SQL (tự đề xuất, KHÔNG phải barem chính thức của khoa). */
  const BAREM_SQL = {
    chon: { ten: 'Truy vấn cơ bản + sắp xếp', y: ['Đúng bảng, đúng cột cần hiển thị: 0.25đ', 'Điều kiện WHERE đúng (AND/OR, chuỗi N\'...\'): 0.5đ', 'ORDER BY đúng cột, đúng chiều: 0.25đ'] },
    ket: { ten: 'Kết nhiều bảng', y: ['Đủ bảng cần nối, điều kiện nối đúng khóa ngoại: 0.5đ', 'Điều kiện lọc đúng: 0.25đ', 'Đúng cột hiển thị (+ ORDER BY / DISTINCT nếu cần): 0.25đ'] },
    gomnhom: { ten: 'Gom nhóm', y: ['Nối bảng + điều kiện WHERE đúng: 0.25đ', 'GROUP BY đủ các cột không gộp trong SELECT: 0.25đ', 'Hàm gộp đúng (COUNT/SUM, có DISTINCT khi cần): 0.25đ', 'HAVING / điều kiện trên nhóm đúng: 0.25đ'] },
    taphop: { ten: 'Hiệu / giao (chưa, không, vừa… vừa…)', y: ['Tập thứ nhất đúng: 0.5đ', 'Tập thứ hai + phép trừ/giao đúng (NOT IN, NOT EXISTS, EXCEPT, INTERSECT): 0.5đ'] },
    phepchia: { ten: 'Phép chia (“tất cả”)', y: ['Xác định đúng tập bị chia (tập “tất cả”): 0.25đ', 'Hai tầng NOT EXISTS (hoặc GROUP BY + HAVING COUNT = tổng): 0.5đ', 'Liên kết đúng giữa truy vấn ngoài và trong: 0.25đ'] },
    nhieunhat: { ten: 'Nhiều nhất / ít nhất', y: ['Gom nhóm + đếm đúng: 0.5đ', 'So với >= ALL / <= ALL (hoặc TOP 1 WITH TIES), không bỏ sót người hòa: 0.5đ'] },
  };

  /* Bảng tầm ảnh hưởng: [quan hệ, Thêm, Xóa, Sửa]. Khóa chính không được sửa nên không ghi vào cột Sửa. */
  const SQL = (id, dang, q, sol, note, alt = []) => ({ id, kind: 'sql', pts: 1, dang, q, sol, alt, note });

  /* ---------- lời giải dùng chung cho 2 mã đề cùng năm ---------- */
  const RB_2021 = {
    boiCanh: 'BENHNHAN, KHAMBENH, PHAUTHUAT',
    noiDung: '∀bn ∈ BENHNHAN:\n   bn.SLPT = COUNT(pt ∈ PHAUTHUAT, kb ∈ KHAMBENH : pt.MAKB = kb.MAKB ∧ kb.MABN = bn.MABN)(pt.MAPT)',
    bang: [['BENHNHAN', '+', '−', '+(SLPT)'], ['KHAMBENH', '−', '−(*)', '+(MABN)'], ['PHAUTHUAT', '+', '+', '+(MAKB)']],
    ghiChu: [
      'Thêm BENHNHAN là “+”: bệnh nhân mới chưa khám lần nào nên phải kiểm SLPT = 0 (nếu đã có ràng buộc mặc định SLPT = 0 thì ghi −(*)).',
      'Thêm KHAMBENH là “−”: lần khám mới chưa có ca phẫu thuật nào nên không làm đổi số lần.',
      '(*) Xóa KHAMBENH: lần khám đang có PHAUTHUAT tham chiếu thì bị RBTV khóa ngoại chặn; lần khám chưa có phẫu thuật thì xóa không đổi số lần.',
      'Sửa KHAMBENH.MABN chuyển các ca phẫu thuật sang bệnh nhân khác; sửa PHAUTHUAT.MAKB có thể chuyển ca sang lần khám của bệnh nhân khác.',
      'Khóa chính (MABN, MAKB, MAPT) không được sửa; các thuộc tính còn lại không liên quan nên là “−”.',
    ],
  };
  const RB_2223 = (dk, kh, cotCH) => ({
    boiCanh: 'CANHO, TRAGOP, HINHTHUCTG',
    noiDung: `∀tg ∈ TRAGOP, ∃ch ∈ CANHO, ∃ht ∈ HINHTHUCTG:\n   tg.MACH = ch.MACH ∧ tg.MAHT = ht.MAHT ∧ (${dk} ⇒ ${kh})`,
    bang: [['CANHO', '−', '−', `+(${cotCH})`], ['HINHTHUCTG', '−', '−', '+(KYHAN)'], ['TRAGOP', '+', '−', '+(MACH, MAHT)']],
    ghiChu: [
      'Thêm CANHO / HINHTHUCTG là “−”: căn hộ hoặc hình thức mới chưa có lượt trả góp nào nên chưa thể vi phạm.',
      'Xóa không làm vi phạm: xóa TRAGOP chỉ bớt bộ cần kiểm; xóa CANHO / HINHTHUCTG đang được tham chiếu bị khóa ngoại chặn.',
      'Khóa chính (MACH, MAHT, MATG) không được sửa.',
    ],
  });
  const RB_2324_1 = {
    boiCanh: 'DETAI, BAIBAOKH',
    noiDung: '∀dt ∈ DETAI:\n   (dt.LoaiDT ∈ {‘A’, ‘B’, ‘C’} ∧ dt.NghiemThu = 1) ⇒ COUNT(bb ∈ BAIBAOKH : bb.MaDT = dt.MaDT)(bb.MaBB) ≥ 2',
    bang: [['DETAI', '−(*)', '−', '+(LoaiDT, NghiemThu)'], ['BAIBAOKH', '−', '+', '+(MaDT)']],
    ghiChu: [
      '(*) Thêm DETAI: theo tân từ, đề tài mới có NghiemThu mặc định là 0 nên chưa thuộc diện phải có 2 bài báo.',
      'Xóa BAIBAOKH hoặc sửa BAIBAOKH.MaDT có thể làm đề tài còn dưới 2 bài.',
      'Khóa chính (MaDT, MaBB) không được sửa.',
    ],
  };
  const RB_2324_2 = {
    boiCanh: 'DETAI, THAMGIADT',
    noiDung: '∀dt ∈ DETAI:\n   (dt.LoaiDT ∈ {‘D1’, ‘D2’, ‘D3’} ∧ dt.KinhPhi > 100000000) ⇒ COUNT(tg ∈ THAMGIADT : tg.MaDT = dt.MaDT)(tg.MaNV) ≥ 5',
    bang: [['DETAI', '+', '−', '+(LoaiDT, KinhPhi)'], ['THAMGIADT', '−', '+', '−(*)']],
    ghiChu: [
      'Thêm DETAI là “+”: đề tài mới chưa có ai tham gia (0 < 5), nếu là đề tài cấp trường trên 100 triệu thì vi phạm ngay.',
      '(*) Sửa THAMGIADT: MaNV, MaDT đều là khóa chính, không được sửa; VaiTroDT, DongGopDT không liên quan.',
    ],
  };
  const RB_2425_1 = {
    boiCanh: 'LICHBAY, LOAIVE',
    noiDung: '∀lb ∈ LICHBAY:\n   lb.SLVeKT ≥ Σ(lv ∈ LOAIVE : lv.MaLB = lb.MaLB)(lv.SLVeToiDa)',
    bang: [['LICHBAY', '−', '−', '+(SLVeKT)'], ['LOAIVE', '+', '−', '+(MaLB, SLVeToiDa)']],
    ghiChu: [
      'Thêm LICHBAY là “−”: lịch bay mới chưa có loại vé nào (tổng = 0) và theo tân từ SLVeKT > 0.',
      'Xóa LOAIVE chỉ làm tổng nhỏ đi nên “−”.',
      'Khóa chính (MaLB, MaLV) không được sửa.',
    ],
  };
  const RB_2425_2 = {
    boiCanh: 'LOAIVE, CTDV',
    noiDung: '∀lv ∈ LOAIVE:\n   lv.SLVeToiDa ≥ COUNT(ct ∈ CTDV : ct.MaLV = lv.MaLV)(ct.MaCTDV)',
    bang: [['LOAIVE', '−', '−', '+(SLVeToiDa)'], ['CTDV', '+', '−', '+(MaLV)']],
    ghiChu: [
      'Thêm LOAIVE là “−”: loại vé mới chưa có chi tiết đặt vé nào (0) và theo tân từ SLVeToiDa ≥ 0.',
      'Xóa CTDV chỉ làm số chi tiết giảm nên “−”.',
      'Khóa chính (MaLV, MaCTDV) không được sửa.',
    ],
  };
  const RBQ = 'Hãy phát biểu chặt chẽ ràng buộc toàn vẹn (bao gồm bối cảnh, nội dung, bảng tầm ảnh hưởng):';
  const RBQ2 = 'Hãy phát biểu chặt chẽ ràng buộc toàn vẹn (nội dung, bối cảnh, bảng tầm ảnh hưởng):';
  const RBQ3 = 'Hãy phát biểu chặt chẽ ràng buộc toàn vẹn sau (bao gồm: bối cảnh, nội dung, bảng tầm ảnh hưởng):';
  const F = s => s.split(', ').map(x => x.split('→'));

  /* ---------- 2020-2021 ---------- */
  const NHIEU_NHAT_BS = SQL('1.2f', 'nhieunhat', 'Cho biết thông tin bác sĩ (MABS, HOTEN) có số lần phụ trách khám bệnh nhiều nhất.',
`SELECT BS.MABS, BS.HOTEN
FROM BACSI BS JOIN PHUTRACH PT ON BS.MABS = PT.MABS
GROUP BY BS.MABS, BS.HOTEN
HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM PHUTRACH GROUP BY MABS);`,
    'Dạng “nhiều nhất”: HAVING COUNT(*) >= ALL (...) lấy đủ mọi người hòa nhau. Viết TOP 1 mà thiếu WITH TIES sẽ mất người hòa (dữ liệu mẫu có 2 bác sĩ cùng 4 lần).',
    [`SELECT TOP 1 WITH TIES BS.MABS, BS.HOTEN
FROM BACSI BS JOIN PHUTRACH PT ON BS.MABS = PT.MABS
GROUP BY BS.MABS, BS.HOTEN
ORDER BY COUNT(*) DESC;`]);

  const E_2021_1 = [
    { id: '1.1', kind: 'rbtv', pts: 2, q: RBQ, rb: '“Số lần phẫu thuật của một bệnh nhân phải bằng số lần phẫu thuật được chỉ định qua các lần khám của bệnh nhân đó.”', luuY: 'Lưu ý: Không được sửa thuộc tính khóa chính.', sol: RB_2021 },
    SQL('1.2a', 'chon', 'Cho biết thông tin bệnh nhân (HOTEN, CMND) thuộc đối tượng ‘BHYT’ hoặc có địa chỉ ở ‘Đồng Nai’. Kết quả được sắp xếp theo số lần phẫu thuật giảm dần.',
`SELECT HOTEN, CMND
FROM BENHNHAN
WHERE DOITUONG = N'BHYT' OR DIACHI LIKE N'%Đồng Nai%'
ORDER BY SLPT DESC;`,
      'Chuỗi có dấu phải có tiền tố N. “Địa chỉ ở Đồng Nai” dùng LIKE N\'%Đồng Nai%\' để bắt cả địa chỉ dài (viết = N\'Đồng Nai\' cũng thường được chấp nhận). ORDER BY được dùng cột không có trong SELECT (SLPT) vì không có DISTINCT.'),
    SQL('1.2b', 'ket', 'Cho biết thông tin (MAKB, MABN, HOTEN) của những bệnh nhân sinh sau năm 2020 có khám bệnh chính là ‘Tim mạch’.',
`SELECT KB.MAKB, BN.MABN, BN.HOTEN
FROM BENHNHAN BN JOIN KHAMBENH KB ON BN.MABN = KB.MABN
WHERE YEAR(BN.NGSINH) > 2020 AND KB.BENH = N'Tim mạch';`,
      '“Sinh sau năm 2020” là YEAR(NGSINH) > 2020 (năm 2020 không tính). MABN có ở cả 2 bảng nên phải ghi BN.MABN, thiếu tên bảng sẽ lỗi “Ambiguous column name”.'),
    SQL('1.2c', 'gomnhom', 'Cho biết số lần khám bệnh của từng bệnh nhân trong năm 2020. Thông tin hiển thị gồm: MABN, HOTEN và SL.',
`SELECT BN.MABN, BN.HOTEN, COUNT(KB.MAKB) AS SL
FROM BENHNHAN BN JOIN KHAMBENH KB ON BN.MABN = KB.MABN
WHERE YEAR(KB.BATDAU) = 2020
GROUP BY BN.MABN, BN.HOTEN;`,
      'Cột nào trong SELECT không nằm trong hàm gộp thì phải có trong GROUP BY (cả HOTEN). Lời giải chỉ liệt kê bệnh nhân có khám trong năm 2020; muốn hiện cả bệnh nhân SL = 0 thì dùng LEFT JOIN và đưa điều kiện năm vào ON.',
      [`SELECT BN.MABN, BN.HOTEN, COUNT(*) AS SL
FROM BENHNHAN BN, KHAMBENH KB
WHERE BN.MABN = KB.MABN AND KB.BATDAU >= '2020-01-01' AND KB.BATDAU < '2021-01-01'
GROUP BY BN.MABN, BN.HOTEN;`]),
    SQL('1.2d', 'taphop', 'Cho biết thông tin những bác sĩ (MABS, HOTEN) có chuyên môn ‘Tai-Mũi-Họng’ chưa được phụ trách khám bệnh trong năm 2020 (BATDAUPT).',
`SELECT MABS, HOTEN
FROM BACSI
WHERE CHUYENMON = N'Tai-Mũi-Họng'
  AND MABS NOT IN (SELECT MABS FROM PHUTRACH WHERE YEAR(BATDAUPT) = 2020);`,
      'Dạng “chưa / không”: lấy tập cần tìm trừ tập đã làm (NOT IN, NOT EXISTS hoặc EXCEPT). Viết JOIN + WHERE YEAR(BATDAUPT) <> 2020 là sai: bác sĩ phụ trách cả 2020 lẫn 2021 vẫn lọt, còn bác sĩ chưa phụ trách lần nào thì bị mất.'),
    SQL('1.2e', 'phepchia', 'Cho biết thông tin (MABS, HOTEN) của những bác sĩ chuyên môn ‘Hồi sức - Cấp cứu’ tham gia tất cả các mã khám bệnh của bệnh nhân ‘Nguyễn Văn A’.',
`SELECT BS.MABS, BS.HOTEN
FROM BACSI BS
WHERE BS.CHUYENMON = N'Hồi sức - Cấp cứu'
  AND NOT EXISTS (
    SELECT * FROM KHAMBENH KB JOIN BENHNHAN BN ON KB.MABN = BN.MABN
    WHERE BN.HOTEN = N'Nguyễn Văn A'
      AND NOT EXISTS (SELECT * FROM PHUTRACH PT
                      WHERE PT.MABS = BS.MABS AND PT.MAKB = KB.MAKB));`,
      'Phép chia: “không tồn tại lần khám nào của Nguyễn Văn A mà bác sĩ này không phụ trách”. Cách 2 đếm số lần khám bác sĩ phụ trách rồi so với tổng số lần khám. Hai cách khác nhau khi Nguyễn Văn A chưa khám lần nào: NOT EXISTS trả về mọi bác sĩ Hồi sức, cách đếm trả về rỗng.',
      [`SELECT BS.MABS, BS.HOTEN
FROM BACSI BS JOIN PHUTRACH PT ON BS.MABS = PT.MABS
     JOIN KHAMBENH KB ON PT.MAKB = KB.MAKB
     JOIN BENHNHAN BN ON KB.MABN = BN.MABN
WHERE BS.CHUYENMON = N'Hồi sức - Cấp cứu' AND BN.HOTEN = N'Nguyễn Văn A'
GROUP BY BS.MABS, BS.HOTEN
HAVING COUNT(DISTINCT KB.MAKB) = (SELECT COUNT(*)
                                  FROM KHAMBENH KB2 JOIN BENHNHAN BN2 ON KB2.MABN = BN2.MABN
                                  WHERE BN2.HOTEN = N'Nguyễn Văn A');`]),
    NHIEU_NHAT_BS,
    { id: '2', kind: 'fd', U: 'ABCDE', F: F('A→BC, A→E, BC→AD, AB→D'),
      q: 'Cho lược đồ quan hệ Q(ABCDE) có tập phụ thuộc hàm: F = {A→ BC, A→E, BC→AD, AB→D}',
      asks: [
        { id: '2.1', type: 'member', X: 'BDC', Y: 'E', pts: 0.75, q: 'Phụ thuộc hàm BDC→E có thuộc F+ không? Giải thích.' },
        { id: '2.2', type: '2nf', pts: 1.25, q: 'Lược đồ quan hệ (Q, F) có đạt dạng chuẩn 2 không? Giải thích.' },
      ] },
  ];

  const E_2021_2 = [
    { id: '1.1', kind: 'rbtv', pts: 2, q: RBQ, rb: '“Số lần phẫu thuật của một bệnh nhân phải bằng số lần phẫu thuật được chỉ định qua các lần khám của bệnh nhân đó.”', luuY: 'Lưu ý: Không được sửa thuộc tính khóa chính.', sol: RB_2021 },
    SQL('1.2a', 'chon', 'Cho biết thông tin khám bệnh (MAKB, KETLUAN) có bệnh chính hoặc bệnh kèm theo là ‘Suy thận’. Kết quả được sắp xếp theo mã bệnh nhân tăng dần.',
`SELECT MAKB, KETLUAN
FROM KHAMBENH
WHERE BENH = N'Suy thận' OR BENHKT = N'Suy thận'
ORDER BY MABN ASC;`,
      '“Bệnh chính hoặc bệnh kèm theo” là OR trên 2 cột. Sắp theo MABN dù MABN không hiển thị: được, vì không có DISTINCT.'),
    SQL('1.2b', 'ket', 'Cho biết thông tin (MAKB, MABS, HOTEN) của những bác sĩ có chuyên môn là ‘Tim mạch’ bắt đầu phụ trách từ năm 2021.',
`SELECT PT.MAKB, BS.MABS, BS.HOTEN
FROM BACSI BS JOIN PHUTRACH PT ON BS.MABS = PT.MABS
WHERE BS.CHUYENMON = N'Tim mạch' AND YEAR(PT.BATDAUPT) >= 2021;`,
      '“Từ năm 2021” lấy cả năm 2021 nên dùng >= 2021. MAKB lấy từ PHUTRACH, không cần nối KHAMBENH.'),
    SQL('1.2c', 'gomnhom', 'Cho biết số lần phụ trách khám bệnh của từng bác sĩ trong năm 2020 (BATDAUPT). Thông tin hiển thị gồm: MABS, HOTEN và SL.',
`SELECT BS.MABS, BS.HOTEN, COUNT(*) AS SL
FROM BACSI BS JOIN PHUTRACH PT ON BS.MABS = PT.MABS
WHERE YEAR(PT.BATDAUPT) = 2020
GROUP BY BS.MABS, BS.HOTEN;`,
      'Lọc năm ở WHERE (trước khi gom nhóm), đếm ở SELECT. Muốn hiện cả bác sĩ 0 lần thì dùng LEFT JOIN, đưa điều kiện năm vào ON và đếm COUNT(PT.MAKB).',
      [`SELECT BS.MABS, BS.HOTEN, COUNT(PT.MAKB) AS SL
FROM BACSI BS, PHUTRACH PT
WHERE BS.MABS = PT.MABS AND PT.BATDAUPT >= '2020-01-01' AND PT.BATDAUPT < '2021-01-01'
GROUP BY BS.MABS, BS.HOTEN;`]),
    SQL('1.2d', 'taphop', 'Cho biết thông tin những bệnh nhân (MABN, HOTEN) được bác sỹ chuẩn đoán cả 2 bệnh chính là ‘Viêm phổi’ và ‘Tim mạch’ có lịch tái khám trong năm 2021.',
`SELECT BN.MABN, BN.HOTEN
FROM BENHNHAN BN JOIN KHAMBENH KB ON BN.MABN = KB.MABN
WHERE KB.BENH = N'Viêm phổi' AND YEAR(KB.TAIKHAM) = 2021
INTERSECT
SELECT BN.MABN, BN.HOTEN
FROM BENHNHAN BN JOIN KHAMBENH KB ON BN.MABN = KB.MABN
WHERE KB.BENH = N'Tim mạch' AND YEAR(KB.TAIKHAM) = 2021;`,
      '“Cả 2 bệnh” là phép giao: mỗi lần khám chỉ có một bệnh chính, nên viết BENH = N\'Viêm phổi\' AND BENH = N\'Tim mạch\' trên cùng một dòng luôn rỗng. Có thể thay INTERSECT bằng IN (...) AND IN (...).'),
    SQL('1.2e', 'phepchia', 'Cho biết thông tin (MABS, HOTEN) của những bác sĩ khoa ‘Cấp cứu’ tham gia tất cả các mã khám bệnh có bộ phận cơ thể cần phẫu thuật là ‘Phổi’.',
`SELECT BS.MABS, BS.HOTEN
FROM BACSI BS
WHERE BS.KHOA = N'Cấp cứu'
  AND NOT EXISTS (
    SELECT * FROM PHAUTHUAT P
    WHERE P.BOPHANPT = N'Phổi'
      AND NOT EXISTS (SELECT * FROM PHUTRACH PT
                      WHERE PT.MABS = BS.MABS AND PT.MAKB = P.MAKB));`,
      'Tập bị chia là các MAKB có phẫu thuật Phổi. Một lần khám có thể có nhiều ca phẫu thuật nên ở cách đếm phải dùng COUNT(DISTINCT ...).',
      [`SELECT BS.MABS, BS.HOTEN
FROM BACSI BS JOIN PHUTRACH PT ON BS.MABS = PT.MABS
     JOIN PHAUTHUAT P ON PT.MAKB = P.MAKB
WHERE BS.KHOA = N'Cấp cứu' AND P.BOPHANPT = N'Phổi'
GROUP BY BS.MABS, BS.HOTEN
HAVING COUNT(DISTINCT PT.MAKB) = (SELECT COUNT(DISTINCT MAKB) FROM PHAUTHUAT WHERE BOPHANPT = N'Phổi');`]),
    SQL('1.2f', 'nhieunhat', 'Cho biết thông tin những bệnh nhân (MABN, HOTEN) có số lần khám bệnh nhiều nhất.',
`SELECT BN.MABN, BN.HOTEN
FROM BENHNHAN BN JOIN KHAMBENH KB ON BN.MABN = KB.MABN
GROUP BY BN.MABN, BN.HOTEN
HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM KHAMBENH GROUP BY MABN);`,
      'Dữ liệu mẫu có 2 bệnh nhân cùng 3 lần khám: >= ALL lấy đủ cả hai. Truy vấn con chỉ cần đếm trên KHAMBENH theo MABN.',
      [`SELECT TOP 1 WITH TIES BN.MABN, BN.HOTEN
FROM BENHNHAN BN JOIN KHAMBENH KB ON BN.MABN = KB.MABN
GROUP BY BN.MABN, BN.HOTEN
ORDER BY COUNT(*) DESC;`]),
    { id: '2', kind: 'fd', U: 'ABCDE', F: F('D→BC, D→E, BC→AD, DB→A'),
      q: 'Cho lược đồ quan hệ Q(ABCDE) có tập phụ thuộc hàm: F = {D→ BC, D→E, BC→AD, DB→A}',
      asks: [
        { id: '2.1', type: 'member', X: 'BAC', Y: 'E', pts: 0.75, q: 'Phụ thuộc hàm BAC→E có thuộc F+ không? Giải thích.' },
        { id: '2.2', type: '2nf', pts: 1.25, q: 'Lược đồ quan hệ (Q, F) có đạt dạng chuẩn 2 không? Giải thích.' },
      ] },
  ];

  /* ---------- 2022-2023 ---------- */
  const CH_JOIN = `FROM KHACHHANG KH JOIN TRAGOP TG ON KH.MAKH = TG.MAKH
     JOIN CANHO CH ON TG.MACH = CH.MACH JOIN LOAICH L ON CH.MALCH = L.MALCH`;
  const fd2223 = (U, Fs, Ftxt, X, Y) => ({ id: '2', kind: 'fd', U, F: F(Fs),
    q: `Cho lược đồ quan hệ R(${U}) với tập phụ thuộc hàm: F = {${Ftxt}}`,
    asks: [
      { id: '2.1', type: 'member', X, Y, pts: 0.75, q: `${X} → ${Y} có là phụ thuộc hàm thành viên của F+ không? Giải thích.` },
      { id: '2.2', type: 'keys', pts: 1, q: 'Tìm tất cả các khóa của lược đồ quan hệ trên? Giải thích.' },
      { id: '2.3', type: 'nf', pts: 0.75, q: 'Xác định dạng chuẩn cao nhất của lược đồ quan hệ trên. Giải thích.' },
    ] });

  const E_2223_1 = [
    { id: '1.1', kind: 'rbtv', pts: 1.5, q: RBQ2, rb: '‘Các căn hộ có diện tích trên 50m2 thì KHÔNG được trả góp với kỳ hạn dưới 24 tháng.’', luuY: '*Lưu ý: Không được sửa khóa chính.',
      sol: RB_2223('ch.DIENTICH > 50', 'ht.KYHAN ≥ 24', 'DIENTICH') },
    SQL('1.2a', 'ket', 'Tìm thông tin những khách hàng (MAKH, TENKH, DIACHI) có năm sinh từ 1980 đến 1985 đã mua trả góp căn hộ vào ngày ‘1/2/2023’ (NGAYMUA).',
`SELECT DISTINCT KH.MAKH, KH.TENKH, KH.DIACHI
FROM KHACHHANG KH JOIN TRAGOP TG ON KH.MAKH = TG.MAKH
WHERE YEAR(KH.NGAYSINH) BETWEEN 1980 AND 1985 AND TG.NGAYMUA = '2023-02-01';`,
      '‘1/2/2023’ theo kiểu Việt Nam (ngày/tháng/năm) là ngày 1 tháng 2. Ghi dạng \'yyyy-mm-dd\' để không phụ thuộc cài đặt ngày của máy, hoặc SET DATEFORMAT dmy rồi ghi \'1/2/2023\'. BETWEEN lấy cả 1980 và 1985.'),
    SQL('1.2b', 'ket', 'Liệt kê thông tin các khách hàng (TENKH, DIACHI) mua trả góp căn hộ có diện tích trên 80m2. Kết quả xuất ra theo tên khách hàng có thứ tự giảm dần.',
`SELECT DISTINCT KH.TENKH, KH.DIACHI
FROM KHACHHANG KH JOIN TRAGOP TG ON KH.MAKH = TG.MAKH
     JOIN CANHO CH ON TG.MACH = CH.MACH
WHERE CH.DIENTICH > 80
ORDER BY KH.TENKH DESC;`,
      'Khách mua nhiều căn sẽ lặp nên dùng DISTINCT. Có DISTINCT thì cột ORDER BY phải có trong SELECT (TENKH có nên được). “Trên 80” là > 80 (dữ liệu mẫu có căn đúng 80m2 để kiểm).'),
    SQL('1.2c', 'gomnhom', 'Liệt kê mã loại căn hộ (MALCH), tên loại căn hộ (TENLCH) và số lượng căn hộ trong từng loại căn hộ.',
`SELECT L.MALCH, L.TENLCH, COUNT(CH.MACH) AS SOLUONG
FROM LOAICH L JOIN CANHO CH ON L.MALCH = CH.MALCH
GROUP BY L.MALCH, L.TENLCH;`,
      'Cách 2 (LEFT JOIN) hiện thêm loại chưa có căn hộ nào với số lượng 0; khi đó phải đếm COUNT(CH.MACH), đếm COUNT(*) thì loại rỗng thành 1. Trên dữ liệu mẫu mọi loại đều có căn hộ nên 2 cách ra giống nhau.',
      [`SELECT L.MALCH, L.TENLCH, COUNT(CH.MACH) AS SOLUONG
FROM LOAICH L LEFT JOIN CANHO CH ON L.MALCH = CH.MALCH
GROUP BY L.MALCH, L.TENLCH;`]),
    SQL('1.2d', 'taphop', 'Cho biết khách hàng (MAKH, TENKH) đang trả góp nhóm chung cư (NHOMCC) ‘cao cấp’ nhưng không trả góp nhóm chung cư ‘trung cấp’.',
`SELECT KH.MAKH, KH.TENKH
${CH_JOIN}
WHERE L.NHOMCC = N'cao cấp'
EXCEPT
SELECT KH.MAKH, KH.TENKH
${CH_JOIN}
WHERE L.NHOMCC = N'trung cấp';`,
      '“Có A nhưng không có B” là phép hiệu (EXCEPT tự bỏ dòng trùng). Viết NHOMCC = N\'cao cấp\' AND NHOMCC <> N\'trung cấp\' trên một dòng là sai vì nó xét từng căn, không xét cả khách hàng.'),
    SQL('1.2e', 'phepchia', 'Tìm khách hàng (TENKH) đã mua trả góp tất cả các căn hộ loại ‘penthouse’ của nhóm chung cư ‘cao cấp’.',
`SELECT KH.TENKH
FROM KHACHHANG KH
WHERE NOT EXISTS (
  SELECT * FROM CANHO CH JOIN LOAICH L ON CH.MALCH = L.MALCH
  WHERE L.TENLCH = N'penthouse' AND L.NHOMCC = N'cao cấp'
    AND NOT EXISTS (SELECT * FROM TRAGOP TG
                    WHERE TG.MAKH = KH.MAKH AND TG.MACH = CH.MACH));`,
      'Tập bị chia: các căn penthouse cao cấp (penthouse trung cấp không tính). Cách 2 đếm số căn penthouse cao cấp khách đã mua, so với tổng số căn loại đó.',
      [`SELECT KH.TENKH
${CH_JOIN}
WHERE L.TENLCH = N'penthouse' AND L.NHOMCC = N'cao cấp'
GROUP BY KH.MAKH, KH.TENKH
HAVING COUNT(DISTINCT CH.MACH) = (SELECT COUNT(*) FROM CANHO CH2 JOIN LOAICH L2 ON CH2.MALCH = L2.MALCH
                                  WHERE L2.TENLCH = N'penthouse' AND L2.NHOMCC = N'cao cấp');`]),
    SQL('1.2f', 'gomnhom', 'Trong năm 2022, loại căn hộ nào (MALCH, TENLCH) thuộc nhóm chung cư \'cao cấp\' có số lượt bán trả góp nhiều hơn 10.',
`SELECT L.MALCH, L.TENLCH
FROM LOAICH L JOIN CANHO CH ON L.MALCH = CH.MALCH
     JOIN TRAGOP TG ON CH.MACH = TG.MACH
WHERE L.NHOMCC = N'cao cấp' AND YEAR(TG.NGAYMUA) = 2022
GROUP BY L.MALCH, L.TENLCH
HAVING COUNT(TG.MATG) > 10;`,
      'Điều kiện trên từng dòng (nhóm cao cấp, năm 2022) đặt ở WHERE; điều kiện trên số đếm của nhóm đặt ở HAVING. Dữ liệu mẫu có một loại đúng 10 lượt để kiểm dấu “>”.',
      [`SELECT L.MALCH, L.TENLCH
FROM LOAICH L
WHERE L.NHOMCC = N'cao cấp'
  AND (SELECT COUNT(*) FROM TRAGOP TG JOIN CANHO CH ON TG.MACH = CH.MACH
       WHERE CH.MALCH = L.MALCH AND YEAR(TG.NGAYMUA) = 2022) > 10;`]),
    fd2223('ABCDEGH', 'AE→BH, B→E, ABH→CD, AB→G, EH→B', 'f1: AE → BH, f2: B → E, f3: ABH → CD, f4: AB → G, f5: EH → B', 'AB', 'DG'),
  ];

  const E_2223_2 = [
    { id: '1.1', kind: 'rbtv', pts: 1.5, q: RBQ2, rb: '‘Các căn hộ có số phòng từ 3 trở xuống KHÔNG được trả góp với kỳ hạn trên 36 tháng.’', luuY: '* Lưu ý: Không được sửa khóa chính.',
      sol: RB_2223('ch.SOPHONG ≤ 3', 'ht.KYHAN ≤ 36', 'SOPHONG') },
    SQL('1.2a', 'ket', 'Tìm các căn hộ (MACH, TENCH) thuộc loại ‘shophouse’ (TENLCH) có giá bán (GIA) từ 1.500.000 đồng đến 2.000.000 đồng.',
`SELECT CH.MACH, CH.TENCH
FROM CANHO CH JOIN LOAICH L ON CH.MALCH = L.MALCH
WHERE L.TENLCH = N'shophouse' AND CH.GIA BETWEEN 1500000 AND 2000000;`,
      'TENLCH nằm ở LOAICH nên phải nối bảng. Số tiền viết liền, không có dấu chấm ngăn cách. BETWEEN lấy cả 2 đầu mút.'),
    SQL('1.2b', 'ket', 'Liệt kê những căn hộ (TENCH, MALCH) thực hiện trả góp trong kỳ hạn lớn hơn 120 tháng? Kết quả trả về sắp xếp theo thứ tự kỳ hạn giảm dần.',
`SELECT CH.TENCH, CH.MALCH
FROM CANHO CH JOIN TRAGOP TG ON CH.MACH = TG.MACH
     JOIN HINHTHUCTG HT ON TG.MAHT = HT.MAHT
WHERE HT.KYHAN > 120
ORDER BY HT.KYHAN DESC;`,
      'Nếu thêm DISTINCT thì SQL Server báo lỗi vì KYHAN không có trong SELECT (“ORDER BY items must appear in the select list if SELECT DISTINCT is specified”). Muốn DISTINCT thì thêm HT.KYHAN vào SELECT.'),
    SQL('1.2c', 'gomnhom', 'Liệt kê mã hình thức trả góp (MAHT), tên hình thức trả góp (TENHT) và số lượng căn hộ trả góp trong từng hình thức trả góp.',
`SELECT HT.MAHT, HT.TENHT, COUNT(DISTINCT TG.MACH) AS SOLUONG
FROM HINHTHUCTG HT JOIN TRAGOP TG ON HT.MAHT = TG.MAHT
GROUP BY HT.MAHT, HT.TENHT;`,
      'Đề hỏi số căn hộ chứ không phải số lượt trả góp: một căn có thể được bán trả góp nhiều lần (dữ liệu mẫu có căn bán 2 lần) nên đếm COUNT(DISTINCT TG.MACH).',
      [`SELECT HT.MAHT, HT.TENHT,
       (SELECT COUNT(DISTINCT TG.MACH) FROM TRAGOP TG WHERE TG.MAHT = HT.MAHT) AS SOLUONG
FROM HINHTHUCTG HT
WHERE EXISTS (SELECT * FROM TRAGOP TG WHERE TG.MAHT = HT.MAHT);`]),
    SQL('1.2d', 'taphop', 'Cho biết khách hàng (MAKH, TENKH) đang trả góp tên loại căn hộ là (TENLCH) ‘penthouse’ và tên loại căn hộ là ‘duplex’.',
`SELECT KH.MAKH, KH.TENKH
${CH_JOIN}
WHERE L.TENLCH = N'penthouse'
INTERSECT
SELECT KH.MAKH, KH.TENKH
${CH_JOIN}
WHERE L.TENLCH = N'duplex';`,
      '“Cả penthouse và duplex” là phép giao. Mỗi căn chỉ thuộc một loại nên TENLCH = N\'penthouse\' AND TENLCH = N\'duplex\' trên một dòng luôn rỗng.'),
    SQL('1.2e', 'phepchia', 'Tìm khách hàng (TENKH) đã mua trả góp tất cả các căn hộ loại duplex của nhóm chung cư cao cấp.',
`SELECT KH.TENKH
FROM KHACHHANG KH
WHERE NOT EXISTS (
  SELECT * FROM CANHO CH JOIN LOAICH L ON CH.MALCH = L.MALCH
  WHERE L.TENLCH = N'duplex' AND L.NHOMCC = N'cao cấp'
    AND NOT EXISTS (SELECT * FROM TRAGOP TG
                    WHERE TG.MAKH = KH.MAKH AND TG.MACH = CH.MACH));`,
      'Giống câu e đề 1, chỉ đổi tập bị chia thành các căn duplex cao cấp.',
      [`SELECT KH.TENKH
${CH_JOIN}
WHERE L.TENLCH = N'duplex' AND L.NHOMCC = N'cao cấp'
GROUP BY KH.MAKH, KH.TENKH
HAVING COUNT(DISTINCT CH.MACH) = (SELECT COUNT(*) FROM CANHO CH2 JOIN LOAICH L2 ON CH2.MALCH = L2.MALCH
                                  WHERE L2.TENLCH = N'duplex' AND L2.NHOMCC = N'cao cấp');`]),
    SQL('1.2f', 'gomnhom', 'Trong năm 2019, khách hàng nào (MAKH, TENKH) có tổng tiền phải trả trước cho việc mua trả góp căn hộ 4 phòng là lớn hơn 900.000.000.',
`SELECT KH.MAKH, KH.TENKH
FROM KHACHHANG KH JOIN TRAGOP TG ON KH.MAKH = TG.MAKH
     JOIN CANHO CH ON TG.MACH = CH.MACH
WHERE YEAR(TG.NGAYMUA) = 2019 AND CH.SOPHONG = 4
GROUP BY KH.MAKH, KH.TENKH
HAVING SUM(TG.SOTIENTT) > 900000000;`,
      'Năm và số phòng lọc ở WHERE, tổng tiền so ở HAVING. Dữ liệu mẫu có khách tổng đúng 900 triệu (không lấy) và khách cộng 2 căn mới vượt 900 triệu (có lấy).',
      [`SELECT KH.MAKH, KH.TENKH
FROM KHACHHANG KH
WHERE (SELECT SUM(TG.SOTIENTT) FROM TRAGOP TG JOIN CANHO CH ON TG.MACH = CH.MACH
       WHERE TG.MAKH = KH.MAKH AND YEAR(TG.NGAYMUA) = 2019 AND CH.SOPHONG = 4) > 900000000;`]),
    fd2223('ABCDEIK', 'A→I, CI→AK, IK→A, AC→D, ACK→BE', 'f1: A → I, f2: CI → AK, f3: IK → A, f4: AC → D, f5: ACK → BE', 'CI', 'DE'),
  ];

  /* ---------- 2023-2024 ---------- */
  const fd2324 = (Fs, Ftxt, X, Y) => ({ id: '2', kind: 'fd', U: 'ABCDEGHI', F: F(Fs),
    q: `Cho lược đồ quan hệ R (A, B, C, D, E, G, H, I) với tập phụ thuộc hàm: F = {${Ftxt}}`,
    asks: [
      { id: '2.1', type: 'member', X, Y, pts: 0.75, q: `${X} → ${Y} có là phụ thuộc hàm thành viên của F+ không? Giải thích.` },
      { id: '2.2', type: 'keys', pts: 1, q: 'Tìm tất cả các khóa của lược đồ quan hệ trên. Giải thích.' },
      { id: '2.3', type: '2nf', pts: 0.75, q: 'Lược đồ quan hệ trên có đạt dạng chuẩn 2 không? Giải thích.' },
    ] });
  const itNhat = (bang, cot) => [`SELECT NV.MaNV, NV.HoTen
FROM NHANVIEN NV JOIN ${bang} X ON NV.MaNV = X.MaNV
GROUP BY NV.MaPhong, NV.MaNV, NV.HoTen
HAVING COUNT(*) <= ALL (SELECT COUNT(*)
                        FROM NHANVIEN NV2 JOIN ${bang} X2 ON NV2.MaNV = X2.MaNV
                        WHERE NV2.MaPhong = NV.MaPhong
                        GROUP BY NV2.MaNV);`,
  [`SELECT A.MaNV, A.HoTen
FROM (SELECT NV.MaPhong, NV.MaNV, NV.HoTen, COUNT(X.${cot}) AS SL
      FROM NHANVIEN NV JOIN ${bang} X ON NV.MaNV = X.MaNV
      GROUP BY NV.MaPhong, NV.MaNV, NV.HoTen) A
WHERE A.SL = (SELECT MIN(B.SL)
              FROM (SELECT NV2.MaPhong, COUNT(X2.${cot}) AS SL
                    FROM NHANVIEN NV2 JOIN ${bang} X2 ON NV2.MaNV = X2.MaNV
                    GROUP BY NV2.MaPhong, NV2.MaNV) B
              WHERE B.MaPhong = A.MaPhong);`]];
  const chiaBB = (loai, dt) => [`SELECT NV.HoTen
FROM NHANVIEN NV
WHERE NOT EXISTS (
  SELECT * FROM BAIBAOKH BB
  WHERE BB.LoaiBB = N'${loai}' AND BB.MaDT = '${dt}'
    AND NOT EXISTS (SELECT * FROM CONGBOBB CB
                    WHERE CB.MaNV = NV.MaNV AND CB.MaBB = BB.MaBB));`,
  [`SELECT NV.HoTen
FROM NHANVIEN NV JOIN CONGBOBB CB ON NV.MaNV = CB.MaNV
     JOIN BAIBAOKH BB ON CB.MaBB = BB.MaBB
WHERE BB.LoaiBB = N'${loai}' AND BB.MaDT = '${dt}'
GROUP BY NV.MaNV, NV.HoTen
HAVING COUNT(*) = (SELECT COUNT(*) FROM BAIBAOKH WHERE LoaiBB = N'${loai}' AND MaDT = '${dt}');`]];

  const [f1Sol, f1Alt] = itNhat('THAMGIADT', 'MaDT');
  const [f2Sol, f2Alt] = itNhat('CONGBOBB', 'MaBB');
  const [e1Sol, e1Alt] = chiaBB('tạp chí quốc tế', 'DT01');
  const [e2Sol, e2Alt] = chiaBB('hội nghị quốc tế', 'DT02');

  const E_2324_1 = [
    { id: '1.1', kind: 'rbtv', pts: 1.5, q: RBQ3, rb: '‘Đề tài thuộc loại đề tài cấp ĐHQG-HCM đã được nghiệm thu phải có tối thiểu 2 bài báo.’', luuY: 'Lưu ý: Không được sửa khóa chính.', sol: RB_2324_1 },
    SQL('1.2a', 'ket', 'Liệt kê nhân viên (MaNV, HoTen) và tên phòng (TenPhong) của phòng có nhiệm vụ là ‘Nghiên cứu’. Sắp xếp kết quả trả về giảm dần theo mã nhân viên.',
`SELECT NV.MaNV, NV.HoTen, P.TenPhong
FROM NHANVIEN NV JOIN PHONG P ON NV.MaPhong = P.MaPhong
WHERE P.NhiemVu = N'Nghiên cứu'
ORDER BY NV.MaNV DESC;`,
      'Nối NHANVIEN với PHONG qua MaPhong (không phải qua MaTrP – đó là trưởng phòng).'),
    SQL('1.2b', 'ket', 'Liệt kê nhân viên (MaNV, HoTen) và loại đề tài (LoaiDT) mà nhân viên đã tham gia trong năm 2023 (NgayBD) với vai trò là ‘chủ nhiệm’ đề tài.',
`SELECT NV.MaNV, NV.HoTen, DT.LoaiDT
FROM NHANVIEN NV JOIN THAMGIADT TG ON NV.MaNV = TG.MaNV
     JOIN DETAI DT ON TG.MaDT = DT.MaDT
WHERE YEAR(DT.NgayBD) = 2023 AND TG.VaiTroDT = N'chủ nhiệm';`,
      'Vai trò nằm ở THAMGIADT, ngày bắt đầu và loại nằm ở DETAI nên nối 3 bảng.'),
    SQL('1.2c', 'taphop', 'Cho biết các nhân viên (MaNV, HoTen) đã công bố bài báo khoa học nhưng không phải là ‘tác giả chính’ của bất kỳ bài báo khoa học nào.',
`SELECT MaNV, HoTen
FROM NHANVIEN
WHERE MaNV IN (SELECT MaNV FROM CONGBOBB)
  AND MaNV NOT IN (SELECT MaNV FROM CONGBOBB WHERE VaiTroBB = N'tác giả chính');`,
      'Phải giữ điều kiện “đã công bố” (IN ...): nếu chỉ viết NOT IN thì nhân viên chưa công bố bài nào cũng lọt vào (dữ liệu mẫu có người như vậy).',
      [`SELECT NV.MaNV, NV.HoTen FROM NHANVIEN NV JOIN CONGBOBB CB ON NV.MaNV = CB.MaNV
EXCEPT
SELECT NV.MaNV, NV.HoTen FROM NHANVIEN NV JOIN CONGBOBB CB ON NV.MaNV = CB.MaNV
WHERE CB.VaiTroBB = N'tác giả chính';`]),
    SQL('1.2d', 'gomnhom', 'Liệt kê mã đề tài, tên đề tài cùng với số lượng bài báo khoa học của các đề tài này được công bố trong năm 2023 (NgayCB).',
`SELECT DT.MaDT, DT.TenDT, COUNT(BB.MaBB) AS SoLuongBB
FROM DETAI DT JOIN BAIBAOKH BB ON DT.MaDT = BB.MaDT
WHERE YEAR(BB.NgayCB) = 2023
GROUP BY DT.MaDT, DT.TenDT;`,
      'Lọc năm công bố ở WHERE rồi mới đếm. GROUP BY phải có cả TenDT vì TenDT nằm trong SELECT.'),
    SQL('1.2e', 'phepchia', 'Tìm nhân viên (HOTEN) đã công bố tất cả các bài báo khoa học trên ‘tạp chí quốc tế’ của đề tài có mã đề tài ‘DT01’.', e1Sol,
      'Tập bị chia: các bài tạp chí quốc tế của DT01. Cách 2 không cần DISTINCT vì khóa chính CONGBOBB là (MaNV, MaBB) nên một người không công bố trùng một bài.', e1Alt),
    SQL('1.2f', 'nhieunhat', 'Với mỗi phòng, tìm nhân viên (MaNV, HoTen) tham gia ít đề tài nhất.', f1Sol,
      '“Với mỗi phòng” nên truy vấn con phải so trong cùng phòng: WHERE NV2.MaPhong = NV.MaPhong (MaPhong có trong GROUP BY nên được dùng). Lời giải chỉ xét nhân viên có tham gia ít nhất 1 đề tài; nếu tính cả người 0 đề tài thì đổi sang LEFT JOIN và COUNT(X.MaDT).', f1Alt),
    fd2324('AC→E, B→H, BE→CG, DE→A, AE→IB', 'f1: AC → E, f2: B → H, f3: BE → CG, f4: DE → A, f5: AE → IB', 'AC', 'DG'),
  ];

  const E_2324_2 = [
    { id: '1.1', kind: 'rbtv', pts: 1.5, q: RBQ3, rb: '‘Đề tài thuộc loại đề tài cấp trường có kinh phí trên 100.000.000 phải có tối thiểu 5 nhân viên tham gia.’', luuY: 'Lưu ý: Không được sửa khóa chính.', sol: RB_2324_2 },
    SQL('1.2a', 'ket', 'Liệt kê nhân viên (MaNV, HoTen) và mã đề tài (MaDT) mà nhân viên đã tham gia với vai trò là ‘chủ nhiệm’ đề tài. Sắp xếp kết quả trả về tăng dần theo mã nhân viên.',
`SELECT NV.MaNV, NV.HoTen, TG.MaDT
FROM NHANVIEN NV JOIN THAMGIADT TG ON NV.MaNV = TG.MaNV
WHERE TG.VaiTroDT = N'chủ nhiệm'
ORDER BY NV.MaNV ASC;`,
      'MaDT có sẵn trong THAMGIADT nên không cần nối DETAI.'),
    SQL('1.2b', 'ket', 'Liệt kê nhân viên (MaNV, HoTen) và hạng bài báo (Hang) mà nhân viên đã công bố ở các ‘tạp chí quốc tế’ với vai trò là ‘tác giả chính’ bài báo.',
`SELECT NV.MaNV, NV.HoTen, BB.Hang
FROM NHANVIEN NV JOIN CONGBOBB CB ON NV.MaNV = CB.MaNV
     JOIN BAIBAOKH BB ON CB.MaBB = BB.MaBB
WHERE BB.LoaiBB = N'tạp chí quốc tế' AND CB.VaiTroBB = N'tác giả chính';`,
      'Loại bài báo ở BAIBAOKH, vai trò ở CONGBOBB.'),
    SQL('1.2c', 'taphop', 'Cho biết các nhân viên (MaNV, HoTen) vừa là ‘tác giả chính’ của một bài báo khoa học, vừa là ‘đồng tác giả’ của một bài báo khoa học khác.',
`SELECT NV.MaNV, NV.HoTen FROM NHANVIEN NV JOIN CONGBOBB CB ON NV.MaNV = CB.MaNV
WHERE CB.VaiTroBB = N'tác giả chính'
INTERSECT
SELECT NV.MaNV, NV.HoTen FROM NHANVIEN NV JOIN CONGBOBB CB ON NV.MaNV = CB.MaNV
WHERE CB.VaiTroBB = N'đồng tác giả';`,
      'Khóa chính CONGBOBB là (MaNV, MaBB): một người chỉ có một vai trò trên một bài, nên 2 bài ở 2 vế chắc chắn khác nhau. Viết VaiTroBB = N\'tác giả chính\' AND VaiTroBB = N\'đồng tác giả\' trên một dòng luôn rỗng.',
      [`SELECT NV.MaNV, NV.HoTen
FROM NHANVIEN NV
WHERE EXISTS (SELECT * FROM CONGBOBB C1 WHERE C1.MaNV = NV.MaNV AND C1.VaiTroBB = N'tác giả chính')
  AND EXISTS (SELECT * FROM CONGBOBB C2 WHERE C2.MaNV = NV.MaNV AND C2.VaiTroBB = N'đồng tác giả');`]),
    SQL('1.2d', 'gomnhom', 'Liệt kê mã nhân viên, tên nhân viên cùng với số lượng đề tài mà nhân viên đó tham gia với vai trò là ‘chủ nhiệm’ đề tài.',
`SELECT NV.MaNV, NV.HoTen, COUNT(*) AS SoDeTai
FROM NHANVIEN NV JOIN THAMGIADT TG ON NV.MaNV = TG.MaNV
WHERE TG.VaiTroDT = N'chủ nhiệm'
GROUP BY NV.MaNV, NV.HoTen;`,
      'Lọc vai trò ở WHERE trước khi đếm. Muốn hiện cả nhân viên 0 đề tài chủ nhiệm thì LEFT JOIN và đưa điều kiện vai trò vào ON.'),
    SQL('1.2e', 'phepchia', 'Tìm nhân viên (HOTEN) đã công bố tất cả các bài báo khoa học trên ‘hội nghị quốc tế’ của đề tài có mã đề tài ‘DT02’.', e2Sol,
      'Giống câu e đề 1, tập bị chia đổi thành các bài hội nghị quốc tế của DT02.', e2Alt),
    SQL('1.2f', 'nhieunhat', 'Với mỗi phòng, tìm nhân viên (MaNV, HoTen) công bố ít bài báo khoa học nhất.', f2Sol,
      'So trong từng phòng như câu f đề 1. Lời giải chỉ xét nhân viên có ít nhất 1 bài; nếu tính cả người chưa công bố bài nào (0 bài là ít nhất) thì đổi sang LEFT JOIN và COUNT(X.MaBB) – dữ liệu mẫu có người như vậy nên 2 cách hiểu ra kết quả khác nhau.', f2Alt),
    fd2324('BD→G, C→I, CG→DH, EG→B, BG→AC', 'f1: BD → G, f2: C → I, f3: CG → DH, f4: EG → B, f5: BG → AC', 'BD', 'EG'),
  ];

  /* ---------- 2024-2025 ---------- */
  const fd2425 = (Fs, Ftxt, X, Y) => ({ id: '2', kind: 'fd', U: 'ABCDEGHI', F: F(Fs),
    q: `Cho lược đồ quan hệ R (U, F) trong đó U là tập thuộc tính và F là tập phụ thuộc hàm:\nU = {A, B, C, D, E, G, H, I}\nF = {${Ftxt}}`,
    asks: [
      { id: '2.1', type: 'member', X, Y, pts: 0.75, q: `Phụ thuộc hàm ${X} → ${Y} có là phụ thuộc hàm thành viên của F không? Giải thích.` },
      { id: '2.2', type: 'keys', pts: 0.75, q: 'Tìm tất cả các khóa của lược đồ quan hệ trên. Giải thích' },
      { id: '2.3', type: 'nf', pts: 1, q: 'Xác định dạng chuẩn cao nhất của lược đồ quan hệ trên. Giải thích.' },
    ] });
  const RBQ4 = 'Hãy phát biểu chặt chẽ ràng buộc toàn vẹn sau (bao gồm: bối cảnh, nội dung, bảng tầm ảnh hưởng):';
  const LUUY4 = 'Lưu ý: Giá trị của thuộc tính khóa chính không sửa được.';

  const E_2425_1 = [
    { id: '1.1', kind: 'rbtv', pts: 1.5, q: RBQ4, rb: 'Số lượng vé khai thác tối đa của mỗi lịch bay phải lớn hơn hoặc bằng tổng số lượng vé tối đa có thể bán của những loại vé thuộc lịch bay đó.', luuY: LUUY4, sol: RB_2425_1 },
    SQL('1.2a', 'ket', 'Liệt kê các mã lịch bay, số hiệu chuyến bay, số giờ bay và trạng thái lịch bay của các chuyến bay có trạng thái khai thác trong tuần là “Hằng ngày”. Sắp xếp kết quả trả về theo số giờ bay tăng dần.',
`SELECT LB.MaLB, LB.SoHieuCB, CB.SoGioBay, LB.TTLichBay
FROM LICHBAY LB JOIN CHUYENBAY CB ON LB.SoHieuCB = CB.SoHieuCB
WHERE CB.TTKhaiThac = N'Hằng ngày'
ORDER BY CB.SoGioBay ASC;`,
      'Số giờ bay và trạng thái khai thác nằm ở CHUYENBAY, mã và trạng thái lịch bay nằm ở LICHBAY.'),
    SQL('1.2b', 'ket', 'Liệt kê số hiệu chuyến bay, mã sân bay đi, mã sân bay đến của những chuyến bay xuất phát từ sân bay có tên “Tân Sơn Nhất” và có giờ khởi hành là 10:30:00 ngày 20/12/2024.',
`SELECT CB.SoHieuCB, CB.SBDi, CB.SBDen
FROM CHUYENBAY CB JOIN SANBAY SB ON CB.SBDi = SB.MaSB
     JOIN LICHBAY LB ON CB.SoHieuCB = LB.SoHieuCB
WHERE SB.TenSB = N'Tân Sơn Nhất' AND LB.GioDi = '2024-12-20 10:30:00';`,
      'Tên sân bay ở SANBAY (nối qua SBDi – sân bay đi), giờ khởi hành ở LICHBAY (GioDi) nên nối 3 bảng. So sánh thời điểm ghi đủ \'yyyy-mm-dd hh:mi:ss\'.'),
    SQL('1.2c', 'taphop', 'Cho biết mã đặt vé, mã lịch bay, mã khách hàng thành viên của các lượt đặt vé có tình trạng “Đã thanh toán”, và đồng thời đặt cả 2 loại vé có hạng ghế “Thương gia” và “Phổ thông” trong năm 2024.',
`SELECT DV.MaDV, DV.MaLB, DV.MaTV
FROM DATVE DV
WHERE DV.TTDatVe = N'Đã thanh toán' AND YEAR(DV.ThoiGianDV) = 2024
  AND EXISTS (SELECT * FROM CTDV CT JOIN LOAIVE LV ON CT.MaLV = LV.MaLV
              WHERE CT.MaDV = DV.MaDV AND LV.HangGhe = N'Thương gia')
  AND EXISTS (SELECT * FROM CTDV CT JOIN LOAIVE LV ON CT.MaLV = LV.MaLV
              WHERE CT.MaDV = DV.MaDV AND LV.HangGhe = N'Phổ thông');`,
      '“Đặt cả 2 hạng” xét trên cùng một lượt đặt vé: dùng 2 EXISTS hoặc INTERSECT theo MaDV. Hạng ghế ở LOAIVE nên phải đi CTDV → LOAIVE.',
      [`SELECT DV.MaDV, DV.MaLB, DV.MaTV
FROM DATVE DV JOIN CTDV CT ON DV.MaDV = CT.MaDV JOIN LOAIVE LV ON CT.MaLV = LV.MaLV
WHERE DV.TTDatVe = N'Đã thanh toán' AND YEAR(DV.ThoiGianDV) = 2024 AND LV.HangGhe = N'Thương gia'
INTERSECT
SELECT DV.MaDV, DV.MaLB, DV.MaTV
FROM DATVE DV JOIN CTDV CT ON DV.MaDV = CT.MaDV JOIN LOAIVE LV ON CT.MaLV = LV.MaLV
WHERE DV.TTDatVe = N'Đã thanh toán' AND YEAR(DV.ThoiGianDV) = 2024 AND LV.HangGhe = N'Phổ thông';`]),
    SQL('1.2d', 'gomnhom', 'Trong các lịch bay có số hiệu chuyến bay “VN121”, thống kê số lượng các chi tiết đặt vé của từng loại vé đã được đặt trong năm 2024. Thông tin hiển thị: Mã loại vé, hạng ghế, số lượng.',
`SELECT LV.MaLV, LV.HangGhe, COUNT(CT.MaCTDV) AS SoLuong
FROM LICHBAY LB JOIN LOAIVE LV ON LB.MaLB = LV.MaLB
     JOIN CTDV CT ON LV.MaLV = CT.MaLV
     JOIN DATVE DV ON CT.MaDV = DV.MaDV
WHERE LB.SoHieuCB = 'VN121' AND YEAR(DV.ThoiGianDV) = 2024
GROUP BY LV.MaLV, LV.HangGhe;`,
      '“Đặt trong năm 2024” xét thời gian đặt vé (DATVE.ThoiGianDV), nên phải nối DATVE dù không hiện cột nào của nó. Dữ liệu mẫu có vé đặt cuối 2024 cho lịch bay năm 2025 (vẫn tính) và vé đặt 2025 (không tính).'),
    SQL('1.2e', 'phepchia', 'Tìm mã và tên của khách hàng thành viên đã thanh toán đặt vé và đã đặt tất cả các loại vé của lịch bay có mã “VN101-080125” trong lần đặt vé đó.',
`SELECT DISTINCT TV.MaTV, TV.TenTV
FROM THANHVIEN TV JOIN DATVE DV ON TV.MaTV = DV.MaTV
WHERE DV.TTDatVe = N'Đã thanh toán' AND DV.MaLB = 'VN101-080125'
  AND NOT EXISTS (
    SELECT * FROM LOAIVE LV
    WHERE LV.MaLB = 'VN101-080125'
      AND NOT EXISTS (SELECT * FROM CTDV CT
                      WHERE CT.MaDV = DV.MaDV AND CT.MaLV = LV.MaLV));`,
      'Phép chia xét theo từng lượt đặt (DV.MaDV), không theo khách: khách đặt đủ loại qua 2 lần đặt khác nhau thì không tính. Lượt đặt chưa thanh toán cũng không tính.',
      [`SELECT DISTINCT TV.MaTV, TV.TenTV
FROM THANHVIEN TV JOIN DATVE DV ON TV.MaTV = DV.MaTV
WHERE DV.TTDatVe = N'Đã thanh toán' AND DV.MaLB = 'VN101-080125'
  AND (SELECT COUNT(DISTINCT CT.MaLV) FROM CTDV CT JOIN LOAIVE LV ON CT.MaLV = LV.MaLV
       WHERE CT.MaDV = DV.MaDV AND LV.MaLB = 'VN101-080125')
    = (SELECT COUNT(*) FROM LOAIVE WHERE MaLB = 'VN101-080125');`]),
    SQL('1.2f', 'gomnhom', 'Trong các chuyến bay khởi hành từ sân bay có mã “SGN” trong năm 2025, tìm các lịch bay đã được đặt hết vé. Thông tin hiển thị: Số hiệu chuyến bay, mã lịch bay, thời gian khởi hành.',
`SELECT LB.SoHieuCB, LB.MaLB, LB.GioDi
FROM LICHBAY LB JOIN CHUYENBAY CB ON LB.SoHieuCB = CB.SoHieuCB
WHERE CB.SBDi = 'SGN' AND YEAR(LB.GioDi) = 2025
  AND LB.SLVeKT <= (SELECT COUNT(*) FROM DATVE DV JOIN CTDV CT ON DV.MaDV = CT.MaDV
                    WHERE DV.MaLB = LB.MaLB);`,
      '“Đặt hết vé”: số vé đã đặt (số chi tiết đặt vé, cũng chính là tổng SLVe) bằng SLVeKT. Ở cách 2, muốn dùng LB.SLVeKT trong HAVING thì phải đưa nó vào GROUP BY. Nếu cần bỏ các lượt đặt đã “Hủy” thì thêm DV.TTDatVe <> N\'Hủy\'.',
      [`SELECT LB.SoHieuCB, LB.MaLB, LB.GioDi
FROM LICHBAY LB JOIN CHUYENBAY CB ON LB.SoHieuCB = CB.SoHieuCB
     JOIN DATVE DV ON LB.MaLB = DV.MaLB
WHERE CB.SBDi = 'SGN' AND YEAR(LB.GioDi) = 2025
GROUP BY LB.SoHieuCB, LB.MaLB, LB.GioDi, LB.SLVeKT
HAVING SUM(DV.SLVe) >= LB.SLVeKT;`]),
    fd2425('B→E, BD→IG, GE→CH, DE→BC, G→A', 'f1: B → E, f2: BD → IG, f3: GE → CH, f4: DE → BC, f5: G → A', 'BG', 'AI'),
  ];

  const E_2425_2 = [
    { id: '1.1', kind: 'rbtv', pts: 1.5, q: RBQ4, rb: 'Số lượng vé tối đa có thể bán của mỗi loại vé phải lớn hơn hoặc bằng số lượng các chi tiết đặt vé đã đặt loại vé đó.', luuY: LUUY4, sol: RB_2425_2 },
    SQL('1.2a', 'ket', 'Liệt kê các mã đặt vé, mã lịch bay, mã khách hàng thành viên và tổng tiền thanh toán của các khách hàng thành viên có sinh nhật trong tháng 12. Sắp xếp kết quả trả về theo tổng tiền thanh toán giảm dần.',
`SELECT DV.MaDV, DV.MaLB, DV.MaTV, DV.TongTienTT
FROM DATVE DV JOIN THANHVIEN TV ON DV.MaTV = TV.MaTV
WHERE MONTH(TV.NgaySinh) = 12
ORDER BY DV.TongTienTT DESC;`,
      '“Sinh nhật trong tháng 12” là MONTH(NgaySinh) = 12, không xét năm.'),
    SQL('1.2b', 'ket', 'Liệt kê số hiệu chuyến bay, mã sân bay đi, mã sân bay đến của những chuyến bay có điểm đến là sân bay có tên “Phú Bài” và có giờ đến là 12:30:00 ngày 22/12/2024.',
`SELECT CB.SoHieuCB, CB.SBDi, CB.SBDen
FROM CHUYENBAY CB JOIN SANBAY SB ON CB.SBDen = SB.MaSB
     JOIN LICHBAY LB ON CB.SoHieuCB = LB.SoHieuCB
WHERE SB.TenSB = N'Phú Bài' AND LB.GioDen = '2024-12-22 12:30:00';`,
      'Lần này nối SANBAY qua SBDen (điểm đến) và so giờ đến GioDen.'),
    SQL('1.2c', 'taphop', 'Cho biết mã, họ và tên của các khách hàng thành viên có đặt vé trong năm 2024 nhưng chưa từng đặt loại vé nào có hạng ghế “Thương gia” và có giá lớn hơn 10 triệu trong các lần đặt vé.',
`SELECT TV.MaTV, TV.HoTV, TV.TenTV
FROM THANHVIEN TV
WHERE TV.MaTV IN (SELECT MaTV FROM DATVE WHERE YEAR(ThoiGianDV) = 2024)
  AND TV.MaTV NOT IN (SELECT DV.MaTV
                      FROM DATVE DV JOIN CTDV CT ON DV.MaDV = CT.MaDV
                           JOIN LOAIVE LV ON CT.MaLV = LV.MaLV
                      WHERE LV.HangGhe = N'Thương gia' AND LV.GiaVe > 10000000);`,
      '“Chưa từng” xét mọi lần đặt, không chỉ năm 2024. Giá lấy theo giá mở bán của loại vé (LOAIVE.GiaVe); nếu hiểu là giá thực tế thì dùng CTDV.GiaVeTT. Dữ liệu mẫu có loại vé đúng 10 triệu để kiểm dấu “>”.',
      [`SELECT TV.MaTV, TV.HoTV, TV.TenTV
FROM THANHVIEN TV JOIN DATVE DV ON TV.MaTV = DV.MaTV
WHERE YEAR(DV.ThoiGianDV) = 2024
EXCEPT
SELECT TV.MaTV, TV.HoTV, TV.TenTV
FROM THANHVIEN TV JOIN DATVE DV ON TV.MaTV = DV.MaTV
     JOIN CTDV CT ON DV.MaDV = CT.MaDV JOIN LOAIVE LV ON CT.MaLV = LV.MaLV
WHERE LV.HangGhe = N'Thương gia' AND LV.GiaVe > 10000000;`]),
    SQL('1.2d', 'gomnhom', 'Với mỗi sân bay, cho biết tổng số lượng vé đã được đặt trong tháng 12 năm 2024 cho các lịch bay của các chuyến bay có điểm khởi hành là sân bay đó. Thông tin hiển thị bao gồm: Mã sân bay, tên sân bay, tổng số lượng vé.',
`SELECT SB.MaSB, SB.TenSB, SUM(DV.SLVe) AS TongSoVe
FROM SANBAY SB JOIN CHUYENBAY CB ON SB.MaSB = CB.SBDi
     JOIN LICHBAY LB ON CB.SoHieuCB = LB.SoHieuCB
     JOIN DATVE DV ON LB.MaLB = DV.MaLB
WHERE YEAR(DV.ThoiGianDV) = 2024 AND MONTH(DV.ThoiGianDV) = 12
GROUP BY SB.MaSB, SB.TenSB;`,
      'Tổng số vé = SUM(DV.SLVe) (hoặc đếm số chi tiết đặt vé). Lời giải chỉ liệt kê sân bay có vé được đặt; muốn hiện cả sân bay 0 vé thì dùng LEFT JOIN và đưa điều kiện tháng vào ON.'),
    SQL('1.2e', 'phepchia', 'Tìm thông tin đặt vé (mã đặt vé, mã khách hàng thành viên) đã đặt tất cả các loại vé của lịch bay có số hiệu chuyến bay “VN602” khởi hành vào lúc 08:15:00 ngày 08/01/2025.',
`SELECT DV.MaDV, DV.MaTV
FROM DATVE DV JOIN LICHBAY LB ON DV.MaLB = LB.MaLB
WHERE LB.SoHieuCB = 'VN602' AND LB.GioDi = '2025-01-08 08:15:00'
  AND NOT EXISTS (
    SELECT * FROM LOAIVE LV
    WHERE LV.MaLB = LB.MaLB
      AND NOT EXISTS (SELECT * FROM CTDV CT
                      WHERE CT.MaDV = DV.MaDV AND CT.MaLV = LV.MaLV));`,
      'Lịch bay được xác định bằng số hiệu + giờ khởi hành (dữ liệu mẫu có VN602 cùng giờ nhưng khác ngày). Đề không yêu cầu đã thanh toán nên không lọc TTDatVe.',
      [`SELECT DV.MaDV, DV.MaTV
FROM DATVE DV JOIN LICHBAY LB ON DV.MaLB = LB.MaLB
     JOIN CTDV CT ON DV.MaDV = CT.MaDV
WHERE LB.SoHieuCB = 'VN602' AND LB.GioDi = '2025-01-08 08:15:00'
GROUP BY DV.MaDV, DV.MaTV, LB.MaLB
HAVING COUNT(DISTINCT CT.MaLV) = (SELECT COUNT(*) FROM LOAIVE LV WHERE LV.MaLB = LB.MaLB);`]),
    SQL('1.2f', 'gomnhom', 'Trong các lịch bay của chuyến bay có số hiệu “VN330” khởi hành trong năm 2025, tìm các loại vé đã được đặt hết. Thông tin hiển thị: Mã lịch bay, thời gian khởi hành, mã loại vé.',
`SELECT LB.MaLB, LB.GioDi, LV.MaLV
FROM LICHBAY LB JOIN LOAIVE LV ON LB.MaLB = LV.MaLB
WHERE LB.SoHieuCB = 'VN330' AND YEAR(LB.GioDi) = 2025
  AND LV.SLVeToiDa <= (SELECT COUNT(*) FROM CTDV CT WHERE CT.MaLV = LV.MaLV);`,
      '“Loại vé đặt hết”: số chi tiết đặt vé của loại vé đó bằng SLVeToiDa. Khác nhau khi có loại vé SLVeToiDa = 0: cách 1 coi là đã hết, cách 2 (JOIN CTDV) bỏ qua.',
      [`SELECT LB.MaLB, LB.GioDi, LV.MaLV
FROM LICHBAY LB JOIN LOAIVE LV ON LB.MaLB = LV.MaLB
     JOIN CTDV CT ON LV.MaLV = CT.MaLV
WHERE LB.SoHieuCB = 'VN330' AND YEAR(LB.GioDi) = 2025
GROUP BY LB.MaLB, LB.GioDi, LV.MaLV, LV.SLVeToiDa
HAVING COUNT(*) >= LV.SLVeToiDa;`]),
    fd2425('D→E, DH→IB, BE→CG, HE→DC, B→A', 'f1: D → E, f2: DH → IB, f3: BE → CG, f4: HE → DC, f5: B → A', 'BD', 'AG'),
  ];

  const ex = (id, year, ma, schema, parts) => ({ id, year, ma, time: 90, schema, parts });
  const EXAMS_LT = [
    ex('2021-1', '2020-2021', 'Đề 1', 'benhvien', E_2021_1),
    ex('2021-2', '2020-2021', 'Đề 2', 'benhvien', E_2021_2),
    ex('2223-1', '2022-2023', 'Đề 1', 'canho', E_2223_1),
    ex('2223-2', '2022-2023', 'Đề 2', 'canho', E_2223_2),
    ex('2324-1', '2023-2024', 'Đề 1', 'nckh', E_2324_1),
    ex('2324-2', '2023-2024', 'Đề 2', 'nckh', E_2324_2),
    ex('2425-1', '2024-2025', 'Đề 1', 'datve', E_2425_1),
    ex('2425-2', '2024-2025', 'Đề 2', 'datve', E_2425_2),
  ];

  const api = { SCHEMAS, EXAMS_LT, BAREM_SQL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
