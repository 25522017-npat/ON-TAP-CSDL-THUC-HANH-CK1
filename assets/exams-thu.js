/* Thi thử từng câu: 4 đề lý thuyết 90 phút (2 đề thật gần nhất + 2 đề tự soạn).
   File này CHỈ chứa đề, không có lời giải: trang thi-thu.html và in-de.html không được lộ đáp án.
   Đề thật lấy từ EXAMS_LT (nạp exams-lt.js trước), chỉ chép phần đề. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const { EXAMS_LT, SCHEMAS } = node ? require('./exams-lt.js') : root;
  const R = (ten, attrs, pk, tanTu) => ({ ten, attrs: attrs.split(', '), pk: pk.split(', '), tanTu });
  const RBQ = 'Hãy phát biểu chặt chẽ ràng buộc toàn vẹn sau (bao gồm: bối cảnh, nội dung, bảng tầm ảnh hưởng):';
  const LUUY = 'Lưu ý: Không được sửa khóa chính.';
  const SQLQ = 'Thực hiện các câu truy vấn sau bằng ngôn ngữ SQL:';

  /* ---------- Đề tự soạn 1: đặt phòng khách sạn ---------- */
  const M1 = {
    ten: 'Đề tự soạn 1 · Đặt phòng khách sạn', nguon: 'Đề tự soạn, lược đồ chưa có trên web',
    schema: {
      intro: 'Cho lược đồ CSDL “Quản lý đặt phòng của một chuỗi khách sạn” như sau:',
      rels: [
        R('KHACHSAN', 'MaKS, TenKS, ThanhPho, SoSao', 'MaKS',
          'Lưu trữ thông tin các khách sạn trong chuỗi. Mỗi khách sạn có mã khách sạn (MaKS) duy nhất, tên khách sạn (TenKS), thành phố nơi khách sạn tọa lạc (ThanhPho) và hạng sao (SoSao, từ 1 đến 5).'),
        R('PHONG', 'MaPhong, MaKS, LoaiPhong, SucChua, GiaDem, TinhTrang', 'MaPhong',
          'Lưu trữ thông tin các phòng. Mỗi phòng có mã phòng (MaPhong) duy nhất trong toàn chuỗi và thuộc một khách sạn (MaKS). LoaiPhong là loại phòng, có thể là “Standard”, “Deluxe” hoặc “Suite”. SucChua là số khách tối đa của phòng, SucChua phải lớn hơn 0. GiaDem là giá thuê niêm yết cho một đêm. TinhTrang là tình trạng hiện tại của phòng, có thể là “Trống”, “Đang sử dụng” hoặc “Bảo trì”.'),
        R('KHACHHANG', 'MaKH, HoTen, GioiTinh, NgaySinh, SoDT, QuocTich', 'MaKH',
          'Lưu trữ thông tin khách hàng. Mỗi khách hàng có mã khách hàng (MaKH) duy nhất, họ tên (HoTen), giới tính (GioiTinh), ngày sinh (NgaySinh), số điện thoại (SoDT) và quốc tịch (QuocTich).'),
        R('DATPHONG', 'MaDP, MaKH, NgayDat, NgayNhan, NgayTra, SoKhach, TongTien, TrangThai', 'MaDP',
          'Lưu trữ các lượt đặt phòng. Mỗi lượt đặt phòng có mã (MaDP) duy nhất, do một khách hàng (MaKH) đặt vào ngày NgayDat, với ngày nhận phòng (NgayNhan) và ngày trả phòng (NgayTra). SoKhach là tổng số khách lưu trú của lượt đặt phòng. TongTien là tổng số tiền phải thanh toán. TrangThai là trạng thái của lượt đặt phòng, có thể là “Đã xác nhận”, “Hoàn thành” hoặc “Đã hủy”.'),
        R('CTDP', 'MaDP, MaPhong, GiaThue', 'MaDP, MaPhong',
          'Lưu trữ chi tiết các phòng của từng lượt đặt phòng. Mỗi lượt đặt phòng có thể đặt nhiều phòng, các phòng trong cùng một lượt đặt phòng phải thuộc cùng một khách sạn. GiaThue là giá thuê một đêm của phòng tại thời điểm đặt.'),
      ],
      note: 'Lưu ý: thuộc tính gạch chân là khóa chính',
    },
    rb: '‘Lượt đặt phòng có trạng thái là “Hoàn thành” thì tổng sức chứa (SucChua) của các phòng được đặt trong lượt đặt phòng đó phải lớn hơn hoặc bằng số khách (SoKhach) của lượt đặt phòng.’',
    sql: [
      'Cho biết mã phòng, loại phòng và giá thuê một đêm của các phòng thuộc các khách sạn ở thành phố “Đà Nẵng” có sức chứa từ 3 khách trở lên. Kết quả sắp xếp theo giá thuê một đêm giảm dần.',
      'Cho biết họ tên, số điện thoại của các khách hàng có quốc tịch “Việt Nam” đã đặt phòng loại “Suite” với ngày nhận phòng trong tháng 12 năm 2025.',
      'Với mỗi khách sạn, cho biết mã khách sạn, tên khách sạn và số lượt đặt phòng có trạng thái “Hoàn thành” trong năm 2025 (tính theo ngày nhận phòng). Chỉ hiển thị các khách sạn có từ 3 lượt đặt phòng trở lên.',
      'Tìm các khách hàng (MaKH, HoTen) đã đặt phòng loại “Deluxe” trong năm 2024 nhưng chưa từng đặt phòng loại “Deluxe” trong năm 2025 (tính theo ngày nhận phòng).',
      'Tìm các khách hàng (MaKH, HoTen) đã lưu trú ở tất cả các khách sạn tại thành phố “Đà Nẵng” (chỉ tính các lượt đặt phòng có trạng thái “Hoàn thành”).',
      'Với mỗi khách sạn, tìm loại phòng được đặt nhiều nhất trong năm 2025 (tính theo ngày nhận phòng; mỗi phòng trong chi tiết đặt phòng tính là một lần đặt; không tính các lượt đặt phòng đã hủy). Thông tin hiển thị: mã khách sạn, loại phòng, số lần được đặt.',
    ],
    fd: { U: 'ABCDEGHI', F: [['BC', 'A'], ['A', 'C'], ['AB', 'DH'], ['D', 'EG'], ['G', 'I']],
      q: 'Cho lược đồ quan hệ R (U, F) trong đó U là tập thuộc tính và F là tập phụ thuộc hàm:\nU = {A, B, C, D, E, G, H, I}\nF = {f1: BC → A, f2: A → C, f3: AB → DH, f4: D → EG, f5: G → I}',
      asks: [
        { pts: 0.75, q: 'Phụ thuộc hàm BC → EI có là phụ thuộc hàm thành viên của F+ không? Giải thích.' },
        { pts: 1, q: 'Tìm tất cả các khóa của lược đồ quan hệ trên. Giải thích.' },
        { pts: 0.75, q: 'Xác định dạng chuẩn cao nhất của lược đồ quan hệ trên. Giải thích.' },
      ] },
  };

  /* ---------- Đề tự soạn 2: khóa học trực tuyến ---------- */
  const M2 = {
    ten: 'Đề tự soạn 2 · Khóa học trực tuyến', nguon: 'Đề tự soạn, lược đồ chưa có trên web',
    schema: {
      intro: 'Cho lược đồ CSDL “Quản lý khóa học trực tuyến của một trung tâm đào tạo” như sau:',
      rels: [
        R('GIANGVIEN', 'MaGV, HoTen, ChuyenMon, Email', 'MaGV',
          'Lưu trữ thông tin giảng viên. Mỗi giảng viên có mã giảng viên (MaGV) duy nhất, họ tên (HoTen), chuyên môn (ChuyenMon) và email liên lạc (Email).'),
        R('KHOAHOC', 'MaKhoa, TenKhoa, LinhVuc, MaGV, HocPhi, SoBuoi, TrangThai', 'MaKhoa',
          'Lưu trữ thông tin khóa học. Mỗi khóa học có mã khóa học (MaKhoa) duy nhất, tên khóa học (TenKhoa), lĩnh vực (LinhVuc, có thể là “Lập trình”, “Thiết kế” hoặc “Ngoại ngữ”), mã giảng viên phụ trách (MaGV), học phí niêm yết (HocPhi), số buổi học (SoBuoi) và trạng thái (TrangThai, có thể là “Đang mở” hoặc “Đã đóng”).'),
        R('HOCVIEN', 'MaHV, HoTen, GioiTinh, NgaySinh, Email, ThanhPho', 'MaHV',
          'Lưu trữ thông tin học viên. Mỗi học viên có mã học viên (MaHV) duy nhất, họ tên (HoTen), giới tính (GioiTinh), ngày sinh (NgaySinh), email (Email) và thành phố đang sinh sống (ThanhPho).'),
        R('DANGKY', 'MaDK, MaHV, MaKhoa, NgayDK, HocPhiTT, TrangThai', 'MaDK',
          'Lưu trữ các lượt đăng ký khóa học. Mỗi lượt đăng ký có mã đăng ký (MaDK) duy nhất, ghi nhận học viên (MaHV) đăng ký khóa học (MaKhoa) vào ngày NgayDK, học phí thực trả sau ưu đãi (HocPhiTT) và trạng thái (TrangThai, có thể là “Đang học”, “Hoàn thành” hoặc “Đã hủy”). Một học viên có thể đăng ký một khóa học nhiều lần (học lại).'),
        R('BAIKT', 'MaBKT, MaKhoa, TenBKT, HeSo', 'MaBKT',
          'Lưu trữ các bài kiểm tra. Mỗi bài kiểm tra có mã bài kiểm tra (MaBKT) duy nhất, thuộc một khóa học (MaKhoa), có tên bài kiểm tra (TenBKT) và hệ số điểm (HeSo).'),
        R('KETQUA', 'MaDK, MaBKT, Diem', 'MaDK, MaBKT',
          'Lưu trữ kết quả kiểm tra: điểm (Diem, thang điểm 10) của bài kiểm tra (MaBKT) trong lượt đăng ký (MaDK).'),
      ],
      note: 'Lưu ý: thuộc tính gạch chân là khóa chính',
    },
    rb: '‘Bài kiểm tra trong mỗi kết quả phải thuộc khóa học mà lượt đăng ký của kết quả đó đã đăng ký.’',
    sql: [
      'Cho biết mã khóa học, tên khóa học và học phí của các khóa học thuộc lĩnh vực “Lập trình” có học phí dưới 2.000.000 đồng hoặc có từ 20 buổi học trở lên. Kết quả sắp xếp theo học phí tăng dần.',
      'Cho biết họ tên, email của các học viên ở thành phố “Cần Thơ” đã đăng ký khóa học do giảng viên “Trần Minh Khoa” phụ trách trong năm 2025 (tính theo ngày đăng ký).',
      'Với mỗi khóa học có trạng thái “Đang mở”, cho biết mã khóa học, tên khóa học và số học viên đăng ký khóa học đó (không tính các lượt đăng ký đã hủy; khóa học chưa có học viên thì ghi 0). Kết quả sắp xếp theo số học viên giảm dần.',
      'Tìm các học viên (MaHV, HoTen) trong năm 2025 vừa đăng ký khóa học thuộc lĩnh vực “Lập trình” vừa đăng ký khóa học thuộc lĩnh vực “Thiết kế” (tính theo ngày đăng ký).',
      'Tìm các học viên (MaHV, HoTen) đã có kết quả cho tất cả các bài kiểm tra của khóa học có mã “KH01”.',
      'Tìm giảng viên (MaGV, HoTen) có tổng học phí thực trả (HocPhiTT) cao nhất trong năm 2025 (tính theo ngày đăng ký, không tính các lượt đăng ký đã hủy), tính trên các khóa học mà giảng viên đó phụ trách.',
    ],
    fd: { U: 'ABCDEGH', F: [['A', 'B'], ['BC', 'D'], ['D', 'AE'], ['CE', 'G'], ['G', 'H']],
      q: 'Cho lược đồ quan hệ Q (A, B, C, D, E, G, H) có tập phụ thuộc hàm:\nF = {f1: A → B, f2: BC → D, f3: D → AE, f4: CE → G, f5: G → H}',
      asks: [
        { pts: 0.75, q: 'Phụ thuộc hàm CE → AB có là phụ thuộc hàm thành viên của F+ không? Giải thích.' },
        { pts: 1, q: 'Tìm tất cả các khóa của lược đồ quan hệ trên. Giải thích.' },
        { pts: 0.75, q: 'Lược đồ quan hệ trên có đạt dạng chuẩn 2 không? Giải thích.' },
      ] },
  };

  const THI_THU = [
    { id: 't1', ref: '2425-1', ten: 'Đề thật 2024-2025 · Đề 1', nguon: 'Đề thi cuối học kỳ I năm học 2024-2025 – Đề 1 (đề thật)' },
    { id: 't2', ref: '2324-1', ten: 'Đề thật 2023-2024 · Đề 1', nguon: 'Đề thi cuối học kỳ I năm học 2023-2024 – Đề 1 (đề thật)' },
    { id: 'm1', ten: M1.ten, nguon: M1.nguon, mau: M1 },
    { id: 'm2', ten: M2.ten, nguon: M2.nguon, mau: M2 },
  ];

  const SO = 'abcdef';
  // → { id, ten, nguon, time, schema, fdQ, fd?, cau: [{ id, nhom, q, pts, extra? }] } – chỉ phần đề.
  function deThu(id) {
    const d = THI_THU.find(x => x.id === id);
    if (!d) return null;
    const out = { id, ten: d.ten, nguon: d.nguon, time: 90 };
    let rb, sql, fd;
    if (d.ref) {
      const ex = EXAMS_LT.find(e => e.id === d.ref), S = SCHEMAS[ex.schema];
      out.schema = { intro: S.intro, rels: S.rels, note: S.note };
      const p = ex.parts.find(x => x.kind === 'rbtv');
      rb = { q: p.q, pts: p.pts, extra: [p.rb, p.luuY] };
      sql = ex.parts.filter(x => x.kind === 'sql').map(x => ({ q: x.q, pts: x.pts }));
      const f = ex.parts.find(x => x.kind === 'fd');
      fd = { q: f.q, asks: f.asks.map(a => ({ q: a.q, pts: a.pts })) };
    } else {
      const M = d.mau;
      out.schema = M.schema;
      out.fd = { U: M.fd.U, F: M.fd.F };
      rb = { q: RBQ, pts: 1.5, extra: [M.rb, LUUY] };
      sql = M.sql.map(q => ({ q, pts: 1 }));
      fd = M.fd;
    }
    out.fdQ = fd.q;
    out.cau = [{ id: '1.1', nhom: 1, q: rb.q, pts: rb.pts, extra: rb.extra }]
      .concat(sql.map((s, i) => ({ id: '1.2' + SO[i], nhom: 1, q: s.q, pts: s.pts })))
      .concat(fd.asks.map((a, i) => ({ id: '2.' + (i + 1), nhom: 2, q: a.q, pts: a.pts })));
    return out;
  }

  const d2 = x => String(Math.round(x * 100) / 100);
  const gio = t => new Date(t).toLocaleString('vi-VN');
  // Văn bản bài làm để dán vào chat cho Claude chấm: đủ đề từng câu + bài làm nguyên văn.
  function baiLamText(de, A, info) {
    const lam = de.cau.filter(c => (A[c.id] || '').trim()).length;
    const L = [
      `BÀI LÀM THI THỬ LÝ THUYẾT CSDL – ${de.ten}`,
      `Mã đề trên web: ${de.id} · ${de.nguon}`,
      `Bắt đầu: ${gio(info.batDau)} · Nộp: ${gio(info.nop)} · Thời gian làm: ${Math.round((info.nop - info.batDau) / 60000)} phút${info.hetGio ? ' (hết giờ, tự nộp)' : ''}`,
      `Đã làm ${lam}/${de.cau.length} câu. Nhờ Claude chấm từng ý theo khung điểm đề thi.`,
    ];
    for (const c of de.cau) {
      if (c.id === '1.2a') L.push('', `Câu 1.2. ${SQLQ}`);
      if (c.id === '2.1') L.push('', `Câu 2. ${de.fdQ}`);
      L.push('', `==================== Câu ${c.id} (${d2(c.pts)} điểm) ====================`,
        `Đề: ${c.q}`, ...(c.extra || []), '--- Bài làm ---', (A[c.id] || '').trim() ? A[c.id].replace(/\s+$/, '') : '(bỏ trống)');
    }
    return L.join('\n') + '\n';
  }

  const api = { THI_THU, deThu, baiLamText, SQLQ };
  if (node) module.exports = api; else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
