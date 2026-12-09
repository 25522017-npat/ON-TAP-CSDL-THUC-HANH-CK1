/* Kho câu hỏi để gen đề luyện tập (trang luyen-tap.html):
   - GEN_LT: đề lý thuyết – mỗi lược đồ có kho RBTV + kho câu SQL theo vị trí a→f (cùng dạng với đề thật).
   - GEN_TH: đề thực hành – mỗi lược đồ có câu DDL + kho RBTV + kho truy vấn.
   Mục { ref: 'mã đề/mã câu' } lấy nguyên câu từ đề thật (exams-lt.js / exams-th.js); mục còn lại là câu tự soạn,
   lời giải đã chạy thật trên SQL Server với dữ liệu mẫu (build/tools/dump_gen.mjs + verify_sql.py).
   Lược đồ “Quản lý thẻ tài khoản” chép nguyên văn từ BT3 (trích đề 1 và 2 thi cuối kỳ HK1 2017-2018). */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const { SCHEMAS_TH, TH_MAU } = node ? require('./exams-th.js') : root;
  const { CHECK_TRG, T, FAIL, CHK, NOTE_CHK } = TH_MAU;

  const ref = id => ({ ref: id });
  const refs = (exam, ids) => ids.split(' ').map(id => ref(exam + '/' + id));
  const SQL = (dang, q, sol, note, alt, nguon) => ({ kind: 'sql', dang, q, sol: sol.trim(), note, alt: (alt || []).map(a => a.trim()), nguon });
  const RBQ = 'Hãy phát biểu chặt chẽ ràng buộc toàn vẹn sau (bao gồm: bối cảnh, nội dung, bảng tầm ảnh hưởng):';
  const LUUY = 'Lưu ý: Không được sửa thuộc tính khóa chính.';
  const RB = (rb, sol, nguon) => ({ kind: 'rbtv', q: RBQ, rb, luuY: LUUY, sol, nguon });

  /* ================= Lược đồ “Quản lý thẻ tài khoản” (BT3) ================= */
  const R = (ten, attrs, pk, tanTu) => ({ ten, attrs: attrs.split(', '), pk: pk.split(', '), tanTu });
  const thetk = {
    id: 'thetk', name: 'Quản lý thẻ tài khoản',
    intro: 'Cho lược đồ cơ sở dữ liệu “Quản lý thẻ tài khoản” gồm các quan hệ như sau:',
    nguon: 'BT3 – Trích đề 1 và 2 thi Cuối kỳ Học kỳ 1 năm học 2017-2018',
    rels: [
      R('KhachHang', 'MaKH, HoTen, NgaySinh, DiaChi, SoDT, CMND', 'MaKH',
        'khách hàng có mã khách hàng (MaKH), họ tên (HoTen), ngày sinh (NgaySinh), địa chỉ (DiaChi), số điện thoại (SoDT) và chứng minh nhân dân (CMND).'),
      R('LoaiTaiKhoan', 'MaLTK, TenLTK, MoTa', 'MaLTK',
        'loại tài khoản có mã loại tài khoản (MaLTK), tên loại tài khoản (TenLTK, VD: tiết kiệm, thanh toán, vay, ...) và mô tả.'),
      R('TaiKhoan', 'SoTK, MaKH, MaLTK, NgayMo, SoDu, LaiSuat, TrangThai', 'SoTK',
        'tài khoản có số tài khoản (SoTK), của khách hàng nào (MaKH), loại tài khoản (MaLTK), ngày mở (NgayMo), số dư (SoDu), lãi suất (LaiSuat) và trạng thái (TrangThai, VD: chưa kích hoạt, hoạt động, khóa, ...).'),
      R('LoaiGiaoDich', 'MaLGD, TenLGD, MoTa', 'MaLGD',
        'loại giao dịch có mã loại (MaLGD), tên loại giao dịch (TenLGD, VD: gửi tiền, rút tiền, thanh toán hóa đơn, ...) và mô tả.'),
      R('GiaoDich', 'MaGD, SoTK, MaLGD, NgayGD, SoTien, NoiDung', 'MaGD',
        'giao dịch có mã giao dịch (MaGD), số tài khoản (SoTK), loại giao dịch (MaLGD), thời điểm giao dịch (NgayGD), số tiền (SoTien) và nội dung (NoiDung).'),
    ],
    note: 'Ghi chú: Các thuộc tính gạch dưới là các thuộc tính khóa chính.',
  };
  thetk.text = thetk.rels.map(r => `${r.ten}(${r.attrs.join(', ')})\nTân từ: ${r.tanTu}`).join('\n') + '\n' + thetk.note;
  const BT3 = c => `BT3 – đề ${'abcdef'.includes(c) ? 1 : 2} cuối kỳ HK1 2017-2018, câu ${c}`;

  /* ================= GEN_LT: câu SQL theo vị trí a→f ================= */
  const sql = {
    benhvien: {
      a: [...refs('2021-1', '1.2a'), ...refs('2021-2', '1.2a'), SQL('chon',
        'Cho biết thông tin bác sĩ (MABS, HOTEN, NAMSINH) có chuyên môn ‘Tim mạch’ hoặc đang công tác tại bệnh viện ‘Nhân dân 115’. Kết quả được sắp xếp theo năm sinh tăng dần.', `
SELECT MABS, HOTEN, NAMSINH
FROM BACSI
WHERE CHUYENMON = N'Tim mạch' OR BENHVIEN = N'Nhân dân 115'
ORDER BY NAMSINH ASC;`,
        '“Hoặc” là OR giữa 2 cột khác nhau; chuỗi có dấu phải có tiền tố N. Bác sĩ thỏa cả 2 điều kiện chỉ hiện một lần vì mỗi bác sĩ là một dòng của BACSI.')],
      b: [...refs('2021-1', '1.2b'), ...refs('2021-2', '1.2b'), SQL('ket',
        'Cho biết thông tin các ca phẫu thuật (MAPT, BOPHANPT, KETQUA) và họ tên bệnh nhân (HOTEN) của những ca phẫu thuật ‘Loại 1’ thuộc các lần khám bắt đầu trong năm 2021.', `
SELECT PT.MAPT, PT.BOPHANPT, PT.KETQUA, BN.HOTEN
FROM PHAUTHUAT PT JOIN KHAMBENH KB ON PT.MAKB = KB.MAKB
     JOIN BENHNHAN BN ON KB.MABN = BN.MABN
WHERE PT.LOAIPT = N'Loại 1' AND YEAR(KB.BATDAU) = 2021;`,
        'PHAUTHUAT không có MABN nên phải đi qua KHAMBENH để tới BENHNHAN (3 bảng). Năm lấy theo thời gian bắt đầu khám (KB.BATDAU).')],
      c: [...refs('2021-1', '1.2c'), ...refs('2021-2', '1.2c'), SQL('gomnhom',
        'Với mỗi bệnh viện (BENHVIEN), cho biết số bác sĩ khác nhau đã từng phụ trách khám bệnh. Thông tin hiển thị: BENHVIEN, SLBS.', `
SELECT BS.BENHVIEN, COUNT(DISTINCT BS.MABS) AS SLBS
FROM BACSI BS JOIN PHUTRACH PT ON BS.MABS = PT.MABS
GROUP BY BS.BENHVIEN;`,
        'Một bác sĩ phụ trách nhiều lần khám sẽ xuất hiện nhiều dòng sau khi JOIN, nên phải COUNT(DISTINCT MABS). Bỏ DISTINCT là đếm số lần phụ trách, sai ý đề.')],
      d: [...refs('2021-1', '1.2d'), ...refs('2021-2', '1.2d'), SQL('taphop',
        'Cho biết những bệnh nhân (MABN, HOTEN) từng khám với bệnh chính là ‘Viêm phổi’ nhưng chưa từng được phẫu thuật.', `
SELECT BN.MABN, BN.HOTEN
FROM BENHNHAN BN JOIN KHAMBENH KB ON BN.MABN = KB.MABN
WHERE KB.BENH = N'Viêm phổi'
EXCEPT
SELECT BN.MABN, BN.HOTEN
FROM BENHNHAN BN JOIN KHAMBENH KB ON BN.MABN = KB.MABN
     JOIN PHAUTHUAT PT ON KB.MAKB = PT.MAKB;`,
        'Dạng “nhưng chưa”: tập bệnh nhân Viêm phổi trừ tập bệnh nhân đã có ca phẫu thuật (ở bất kỳ lần khám nào). EXCEPT tự bỏ trùng; cách NOT IN cần DISTINCT vì một bệnh nhân có thể khám Viêm phổi nhiều lần.',
        [`
SELECT DISTINCT BN.MABN, BN.HOTEN
FROM BENHNHAN BN JOIN KHAMBENH KB ON BN.MABN = KB.MABN
WHERE KB.BENH = N'Viêm phổi'
  AND BN.MABN NOT IN (SELECT KB2.MABN
                      FROM KHAMBENH KB2 JOIN PHAUTHUAT PT ON KB2.MAKB = PT.MAKB);`])],
      e: [...refs('2021-1', '1.2e'), ...refs('2021-2', '1.2e'), SQL('phepchia',
        'Cho biết thông tin bác sĩ (MABS, HOTEN) đã phụ trách tất cả các lần khám bệnh trong năm 2020 (BATDAU) của bệnh nhân ‘Nguyễn Văn A’.', `
SELECT BS.MABS, BS.HOTEN
FROM BACSI BS
WHERE NOT EXISTS (
    SELECT * FROM KHAMBENH KB JOIN BENHNHAN BN ON KB.MABN = BN.MABN
    WHERE BN.HOTEN = N'Nguyễn Văn A' AND YEAR(KB.BATDAU) = 2020
      AND NOT EXISTS (SELECT * FROM PHUTRACH PT
                      WHERE PT.MABS = BS.MABS AND PT.MAKB = KB.MAKB));`,
        'Tập bị chia là các lần khám năm 2020 của Nguyễn Văn A: điều kiện năm phải nằm trong truy vấn con tầng 1. Cách 2 đếm số lần khám đó mà bác sĩ phụ trách rồi so với tổng.',
        [`
SELECT BS.MABS, BS.HOTEN
FROM BACSI BS JOIN PHUTRACH PT ON BS.MABS = PT.MABS
     JOIN KHAMBENH KB ON PT.MAKB = KB.MAKB
     JOIN BENHNHAN BN ON KB.MABN = BN.MABN
WHERE BN.HOTEN = N'Nguyễn Văn A' AND YEAR(KB.BATDAU) = 2020
GROUP BY BS.MABS, BS.HOTEN
HAVING COUNT(DISTINCT KB.MAKB) = (SELECT COUNT(*)
                                  FROM KHAMBENH KB2 JOIN BENHNHAN BN2 ON KB2.MABN = BN2.MABN
                                  WHERE BN2.HOTEN = N'Nguyễn Văn A' AND YEAR(KB2.BATDAU) = 2020);`])],
      f: [...refs('2021-1', '1.2f'), ...refs('2021-2', '1.2f'), SQL('nhieunhat',
        'Cho biết bệnh nhân (MABN, HOTEN) có số ca phẫu thuật nhiều nhất (đếm theo các ca phẫu thuật trong bảng PHAUTHUAT).', `
SELECT BN.MABN, BN.HOTEN
FROM BENHNHAN BN JOIN KHAMBENH KB ON BN.MABN = KB.MABN
     JOIN PHAUTHUAT PT ON KB.MAKB = PT.MAKB
GROUP BY BN.MABN, BN.HOTEN
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM KHAMBENH KB2 JOIN PHAUTHUAT PT2 ON KB2.MAKB = PT2.MAKB
                        GROUP BY KB2.MABN);`,
        'Đếm ca phẫu thuật qua KHAMBENH (PHAUTHUAT không có MABN), rồi so >= ALL để giữ người hòa. Nếu tin cột SLPT đã đúng (có RBTV của đề 2020-2021) thì có thể so trực tiếp SLPT như cách 2.',
        [`
SELECT MABN, HOTEN
FROM BENHNHAN
WHERE SLPT >= ALL (SELECT SLPT FROM BENHNHAN);`])],
    },
    canho: {
      a: [...refs('2223-1', '1.2a'), ...refs('2223-2', '1.2a'), SQL('ket',
        'Cho biết các căn hộ (MACH, TENCH, GIA) thuộc nhóm chung cư ‘trung cấp’ có từ 4 phòng trở lên. Kết quả sắp xếp theo giá giảm dần.', `
SELECT CH.MACH, CH.TENCH, CH.GIA
FROM CANHO CH JOIN LOAICH L ON CH.MALCH = L.MALCH
WHERE L.NHOMCC = N'trung cấp' AND CH.SOPHONG >= 4
ORDER BY CH.GIA DESC;`,
        'Nhóm chung cư nằm ở LOAICH nên phải nối qua MALCH. “Từ 4 phòng trở lên” là >= 4.')],
      b: [...refs('2223-1', '1.2b'), ...refs('2223-2', '1.2b'), SQL('ket',
        'Cho biết những khách hàng (MAKH, TENKH) đã mua căn hộ trả góp theo hình thức có lãi suất trên 0.7%/tháng trong năm 2019.', `
SELECT DISTINCT KH.MAKH, KH.TENKH
FROM KHACHHANG KH JOIN TRAGOP TG ON KH.MAKH = TG.MAKH
     JOIN HINHTHUCTG HT ON TG.MAHT = HT.MAHT
WHERE HT.LAISUAT > 0.7 AND YEAR(TG.NGAYMUA) = 2019;`,
        'LAISUAT lưu theo đơn vị %/tháng nên so trực tiếp > 0.7. DISTINCT vì một khách có thể mua nhiều căn trong năm.')],
      c: [...refs('2223-1', '1.2c'), ...refs('2223-2', '1.2c'), SQL('gomnhom',
        'Với mỗi hình thức trả góp (MAHT, TENHT), cho biết số khách hàng khác nhau đã mua theo hình thức đó.', `
SELECT HT.MAHT, HT.TENHT, COUNT(DISTINCT TG.MAKH) AS SLKH
FROM HINHTHUCTG HT JOIN TRAGOP TG ON HT.MAHT = TG.MAHT
GROUP BY HT.MAHT, HT.TENHT;`,
        '“Số khách hàng khác nhau” → COUNT(DISTINCT MAKH). Muốn hiện cả hình thức chưa ai mua (0) thì dùng LEFT JOIN.')],
      d: [...refs('2223-1', '1.2d'), ...refs('2223-2', '1.2d'), SQL('taphop',
        'Cho biết các căn hộ (MACH, TENCH) thuộc nhóm chung cư ‘trung cấp’ chưa được bán trả góp.', `
SELECT CH.MACH, CH.TENCH
FROM CANHO CH JOIN LOAICH L ON CH.MALCH = L.MALCH
WHERE L.NHOMCC = N'trung cấp'
  AND CH.MACH NOT IN (SELECT MACH FROM TRAGOP);`,
        'Dạng “chưa”: căn hộ trung cấp trừ căn hộ đã có trong TRAGOP. Viết JOIN TRAGOP rồi lọc là sai vì căn chưa bán không có dòng nào để nối.',
        [`
SELECT CH.MACH, CH.TENCH
FROM CANHO CH JOIN LOAICH L ON CH.MALCH = L.MALCH
WHERE L.NHOMCC = N'trung cấp'
  AND NOT EXISTS (SELECT * FROM TRAGOP TG WHERE TG.MACH = CH.MACH);`])],
      e: [...refs('2223-1', '1.2e'), ...refs('2223-2', '1.2e'), SQL('phepchia',
        'Cho biết những khách hàng (MAKH, TENKH) đã mua trả góp theo tất cả các hình thức có kỳ hạn từ 180 tháng trở lên.', `
SELECT KH.MAKH, KH.TENKH
FROM KHACHHANG KH
WHERE NOT EXISTS (
    SELECT * FROM HINHTHUCTG HT
    WHERE HT.KYHAN >= 180
      AND NOT EXISTS (SELECT * FROM TRAGOP TG
                      WHERE TG.MAKH = KH.MAKH AND TG.MAHT = HT.MAHT));`,
        'Tập bị chia: các hình thức có KYHAN >= 180. Không tồn tại hình thức nào trong tập đó mà khách chưa mua theo.',
        [`
SELECT KH.MAKH, KH.TENKH
FROM KHACHHANG KH JOIN TRAGOP TG ON KH.MAKH = TG.MAKH
     JOIN HINHTHUCTG HT ON TG.MAHT = HT.MAHT
WHERE HT.KYHAN >= 180
GROUP BY KH.MAKH, KH.TENKH
HAVING COUNT(DISTINCT HT.MAHT) = (SELECT COUNT(*) FROM HINHTHUCTG WHERE KYHAN >= 180);`])],
      f: [...refs('2223-1', '1.2f'), ...refs('2223-2', '1.2f'), SQL('gomnhom',
        'Cho biết nhóm chung cư (NHOMCC) có tổng số tiền trả trước của các lượt trả góp trong năm 2019 trên 2.000.000.000. Thông tin hiển thị: NHOMCC, TONGTT.', `
SELECT L.NHOMCC, SUM(TG.SOTIENTT) AS TONGTT
FROM LOAICH L JOIN CANHO CH ON L.MALCH = CH.MALCH
     JOIN TRAGOP TG ON CH.MACH = TG.MACH
WHERE YEAR(TG.NGAYMUA) = 2019
GROUP BY L.NHOMCC
HAVING SUM(TG.SOTIENTT) > 2000000000;`,
        'Điều kiện năm lọc từng dòng → WHERE; điều kiện trên tổng → HAVING. Viết số không có dấu chấm ngăn cách trong SQL.')],
    },
    nckh: {
      a: [...refs('2324-1', '1.2a'), ...refs('2324-2', '1.2a'), SQL('ket',
        'Cho biết các nhân viên nữ (MaNV, HoTen, Email) làm việc ở phòng có nhiệm vụ là ‘Nghiên cứu’. Kết quả sắp xếp theo họ tên tăng dần.', `
SELECT NV.MaNV, NV.HoTen, NV.Email
FROM NHANVIEN NV JOIN PHONG P ON NV.MaPhong = P.MaPhong
WHERE NV.GioiTinh = N'Nữ' AND P.NhiemVu = N'Nghiên cứu'
ORDER BY NV.HoTen ASC;`,
        'Nhiệm vụ nằm ở PHONG nên nối NHANVIEN với PHONG qua MaPhong. Chuỗi N\'Nữ\', N\'Nghiên cứu\' phải có N.')],
      b: [...refs('2324-1', '1.2b'), ...refs('2324-2', '1.2b'), SQL('ket',
        'Cho biết các bài báo (MaBB, TenBB, Hang) là sản phẩm của đề tài loại ‘A’ hoặc ‘B’ và được công bố trong năm 2023 (NgayCB).', `
SELECT BB.MaBB, BB.TenBB, BB.Hang
FROM BAIBAOKH BB JOIN DETAI DT ON BB.MaDT = DT.MaDT
WHERE DT.LoaiDT IN ('A', 'B') AND YEAR(BB.NgayCB) = 2023;`,
        '“Loại A hoặc B” viết IN (\'A\', \'B\') gọn hơn OR. Năm công bố lấy theo NgayCB, không phải NgayCN.')],
      c: [...refs('2324-1', '1.2c'), ...refs('2324-2', '1.2c'), SQL('taphop',
        'Cho biết những nhân viên (MaNV, HoTen) có tham gia đề tài nhưng chưa công bố bài báo khoa học nào.', `
SELECT NV.MaNV, NV.HoTen
FROM NHANVIEN NV
WHERE NV.MaNV IN (SELECT MaNV FROM THAMGIADT)
  AND NV.MaNV NOT IN (SELECT MaNV FROM CONGBOBB);`,
        'Tập 1: nhân viên có trong THAMGIADT; tập 2: nhân viên có trong CONGBOBB; lấy hiệu. Có thể viết EXCEPT như cách 2.',
        [`
SELECT NV.MaNV, NV.HoTen
FROM NHANVIEN NV JOIN THAMGIADT TG ON NV.MaNV = TG.MaNV
EXCEPT
SELECT NV.MaNV, NV.HoTen
FROM NHANVIEN NV JOIN CONGBOBB CB ON NV.MaNV = CB.MaNV;`])],
      d: [...refs('2324-1', '1.2d'), ...refs('2324-2', '1.2d'), SQL('gomnhom',
        'Với mỗi phòng (MaPhong, TenPhong), cho biết số đề tài khác nhau mà nhân viên của phòng đã tham gia.', `
SELECT P.MaPhong, P.TenPhong, COUNT(DISTINCT TG.MaDT) AS SLDT
FROM PHONG P JOIN NHANVIEN NV ON P.MaPhong = NV.MaPhong
     JOIN THAMGIADT TG ON NV.MaNV = TG.MaNV
GROUP BY P.MaPhong, P.TenPhong;`,
        'Hai nhân viên cùng phòng tham gia cùng một đề tài chỉ tính 1 → COUNT(DISTINCT MaDT).')],
      e: [...refs('2324-1', '1.2e'), ...refs('2324-2', '1.2e'), SQL('phepchia',
        'Cho biết những nhân viên (MaNV, HoTen) đã tham gia tất cả các đề tài có kinh phí trên 250.000.000.', `
SELECT NV.MaNV, NV.HoTen
FROM NHANVIEN NV
WHERE NOT EXISTS (
    SELECT * FROM DETAI DT
    WHERE DT.KinhPhi > 250000000
      AND NOT EXISTS (SELECT * FROM THAMGIADT TG
                      WHERE TG.MaNV = NV.MaNV AND TG.MaDT = DT.MaDT));`,
        'Tập bị chia: đề tài có KinhPhi > 250000000. Cách 2 đếm số đề tài đó mà nhân viên tham gia và so với tổng.',
        [`
SELECT NV.MaNV, NV.HoTen
FROM NHANVIEN NV JOIN THAMGIADT TG ON NV.MaNV = TG.MaNV
     JOIN DETAI DT ON TG.MaDT = DT.MaDT
WHERE DT.KinhPhi > 250000000
GROUP BY NV.MaNV, NV.HoTen
HAVING COUNT(DISTINCT DT.MaDT) = (SELECT COUNT(*) FROM DETAI WHERE KinhPhi > 250000000);`])],
      f: [...refs('2324-1', '1.2f'), ...refs('2324-2', '1.2f'), SQL('nhieunhat',
        'Cho biết nhân viên (MaNV, HoTen) công bố nhiều bài báo hạng ‘A*’ hoặc ‘A’ nhất.', `
SELECT NV.MaNV, NV.HoTen
FROM NHANVIEN NV JOIN CONGBOBB CB ON NV.MaNV = CB.MaNV
     JOIN BAIBAOKH BB ON CB.MaBB = BB.MaBB
WHERE BB.Hang IN ('A*', 'A')
GROUP BY NV.MaNV, NV.HoTen
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM CONGBOBB CB2 JOIN BAIBAOKH BB2 ON CB2.MaBB = BB2.MaBB
                        WHERE BB2.Hang IN ('A*', 'A')
                        GROUP BY CB2.MaNV);`,
        'Điều kiện hạng phải có ở cả truy vấn ngoài và truy vấn con, thiếu ở truy vấn con sẽ so với số bài mọi hạng. Dữ liệu mẫu có 2 nhân viên hòa nhau.',
        [`
SELECT TOP 1 WITH TIES NV.MaNV, NV.HoTen
FROM NHANVIEN NV JOIN CONGBOBB CB ON NV.MaNV = CB.MaNV
     JOIN BAIBAOKH BB ON CB.MaBB = BB.MaBB
WHERE BB.Hang IN ('A*', 'A')
GROUP BY NV.MaNV, NV.HoTen
ORDER BY COUNT(*) DESC;`])],
    },
    datve: {
      a: [...refs('2425-1', '1.2a'), ...refs('2425-2', '1.2a'), SQL('ket',
        'Liệt kê các lịch bay (MaLB, GioDi, GioDen) khởi hành từ sân bay ở thành phố ‘Hà Nội’ trong tháng 1 năm 2025.', `
SELECT LB.MaLB, LB.GioDi, LB.GioDen
FROM LICHBAY LB JOIN CHUYENBAY CB ON LB.SoHieuCB = CB.SoHieuCB
     JOIN SANBAY SB ON CB.SBDi = SB.MaSB
WHERE SB.ThanhPho = N'Hà Nội' AND YEAR(LB.GioDi) = 2025 AND MONTH(LB.GioDi) = 1;`,
        'Sân bay đi nằm ở CHUYENBAY (SBDi) nên phải nối LICHBAY → CHUYENBAY → SANBAY. Nối nhầm SBDen là lấy chuyến bay tới Hà Nội.')],
      b: [...refs('2425-1', '1.2b'), ...refs('2425-2', '1.2b'), SQL('ket',
        'Cho biết họ, tên hành khách (HoHK, TenHK) và hạng ghế (HangGhe) của các vé thuộc những lượt đặt vé đã thanh toán trên lịch bay ‘VN101-201224’.', `
SELECT CT.HoHK, CT.TenHK, LV.HangGhe
FROM CTDV CT JOIN DATVE DV ON CT.MaDV = DV.MaDV
     JOIN LOAIVE LV ON CT.MaLV = LV.MaLV
WHERE DV.MaLB = 'VN101-201224' AND DV.TTDatVe = N'Đã thanh toán';`,
        'Hạng ghế nằm ở LOAIVE (qua MaLV), tình trạng thanh toán nằm ở DATVE (qua MaDV).')],
      c: [...refs('2425-1', '1.2c'), ...refs('2425-2', '1.2c'), SQL('taphop',
        'Cho biết những thành viên (MaTV, HoTV, TenTV) đã từng đặt vé chuyến bay ‘VN602’ nhưng chưa từng đặt vé chuyến bay ‘VN330’.', `
SELECT TV.MaTV, TV.HoTV, TV.TenTV
FROM THANHVIEN TV JOIN DATVE DV ON TV.MaTV = DV.MaTV
     JOIN LICHBAY LB ON DV.MaLB = LB.MaLB
WHERE LB.SoHieuCB = 'VN602'
EXCEPT
SELECT TV.MaTV, TV.HoTV, TV.TenTV
FROM THANHVIEN TV JOIN DATVE DV ON TV.MaTV = DV.MaTV
     JOIN LICHBAY LB ON DV.MaLB = LB.MaLB
WHERE LB.SoHieuCB = 'VN330';`,
        'Số hiệu chuyến bay nằm ở LICHBAY nên mỗi tập đều nối DATVE với LICHBAY. Viết WHERE SoHieuCB = \'VN602\' AND SoHieuCB <> \'VN330\' trên cùng dòng là sai.',
        [`
SELECT DISTINCT TV.MaTV, TV.HoTV, TV.TenTV
FROM THANHVIEN TV JOIN DATVE DV ON TV.MaTV = DV.MaTV
     JOIN LICHBAY LB ON DV.MaLB = LB.MaLB
WHERE LB.SoHieuCB = 'VN602'
  AND TV.MaTV NOT IN (SELECT DV2.MaTV
                      FROM DATVE DV2 JOIN LICHBAY LB2 ON DV2.MaLB = LB2.MaLB
                      WHERE LB2.SoHieuCB = 'VN330');`])],
      d: [...refs('2425-1', '1.2d'), ...refs('2425-2', '1.2d'), SQL('gomnhom',
        'Với mỗi hạng ghế (HangGhe), cho biết số vé đã đặt thuộc các lượt đặt vé đã thanh toán.', `
SELECT LV.HangGhe, COUNT(*) AS SLVe
FROM CTDV CT JOIN LOAIVE LV ON CT.MaLV = LV.MaLV
     JOIN DATVE DV ON CT.MaDV = DV.MaDV
WHERE DV.TTDatVe = N'Đã thanh toán'
GROUP BY LV.HangGhe;`,
        'Mỗi dòng CTDV là một vé nên đếm COUNT(*) trên CTDV. Lọc “đã thanh toán” trước khi gom nhóm (WHERE).')],
      e: [...refs('2425-1', '1.2e'), ...refs('2425-2', '1.2e'), SQL('phepchia',
        'Cho biết những thành viên (MaTV, HoTV, TenTV) đã đặt vé (đã thanh toán) trên tất cả các lịch bay của chuyến bay ‘VN602’.', `
SELECT TV.MaTV, TV.HoTV, TV.TenTV
FROM THANHVIEN TV
WHERE NOT EXISTS (
    SELECT * FROM LICHBAY LB
    WHERE LB.SoHieuCB = 'VN602'
      AND NOT EXISTS (SELECT * FROM DATVE DV
                      WHERE DV.MaTV = TV.MaTV AND DV.MaLB = LB.MaLB
                        AND DV.TTDatVe = N'Đã thanh toán'));`,
        'Tập bị chia: các lịch bay của VN602. Điều kiện “đã thanh toán” thuộc lượt đặt nên đặt ở truy vấn con tầng trong cùng.',
        [`
SELECT TV.MaTV, TV.HoTV, TV.TenTV
FROM THANHVIEN TV JOIN DATVE DV ON TV.MaTV = DV.MaTV
     JOIN LICHBAY LB ON DV.MaLB = LB.MaLB
WHERE LB.SoHieuCB = 'VN602' AND DV.TTDatVe = N'Đã thanh toán'
GROUP BY TV.MaTV, TV.HoTV, TV.TenTV
HAVING COUNT(DISTINCT LB.MaLB) = (SELECT COUNT(*) FROM LICHBAY WHERE SoHieuCB = 'VN602');`])],
      f: [...refs('2425-1', '1.2f'), ...refs('2425-2', '1.2f'), SQL('gomnhom',
        'Cho biết các chuyến bay (SoHieuCB) có tổng số vé được đặt cho các lịch bay khởi hành trong tháng 12 năm 2024 từ 4 vé trở lên.', `
SELECT LB.SoHieuCB, COUNT(*) AS SLVe
FROM LICHBAY LB JOIN DATVE DV ON LB.MaLB = DV.MaLB
     JOIN CTDV CT ON DV.MaDV = CT.MaDV
WHERE YEAR(LB.GioDi) = 2024 AND MONTH(LB.GioDi) = 12
GROUP BY LB.SoHieuCB
HAVING COUNT(*) >= 4;`,
        'Mỗi dòng CTDV là một vé. Có thể cộng DATVE.SLVe như cách 2 (theo tân từ SLVe bằng số chi tiết đặt vé).',
        [`
SELECT LB.SoHieuCB, SUM(DV.SLVe) AS SLVe
FROM LICHBAY LB JOIN DATVE DV ON LB.MaLB = DV.MaLB
WHERE YEAR(LB.GioDi) = 2024 AND MONTH(LB.GioDi) = 12
GROUP BY LB.SoHieuCB
HAVING SUM(DV.SLVe) >= 4;`])],
    },
    thetk: {
      a: [
        SQL('chon', 'Hiển thị thông tin các tài khoản của các khách hàng (SoTK, TrangThai, SoDu) đã mở tài khoản vào ngày ‘01/01/2017’ (NgayMo) và sắp xếp kết quả theo số dư tăng dần.', `
SELECT SoTK, TrangThai, SoDu
FROM TaiKhoan
WHERE NgayMo = '2017-01-01'
ORDER BY SoDu ASC;`,
          'Ngày viết theo dạng \'yyyy-mm-dd\' (hoặc \'yyyymmdd\') để không phụ thuộc cài đặt ngày của máy. ‘01/01/2017’ trong đề là ngày 1 tháng 1.', [], BT3('a')),
        SQL('chon', 'Hiển thị danh sách các giao dịch (MaGD, SoTK, SoTien) đã thực hiện giao dịch vào ngày ‘01/01/2017’ (NgayGD) và sắp xếp kết quả theo thứ tự giảm dần số tiền.', `
SELECT MaGD, SoTK, SoTien
FROM GiaoDich
WHERE CONVERT(date, NgayGD) = '2017-01-01'
ORDER BY SoTien DESC;`,
          'NgayGD là thời điểm (có giờ phút) nên so NgayGD = \'2017-01-01\' chỉ bắt được giao dịch lúc 00:00. Đổi về kiểu date, hoặc lọc khoảng [01/01, 02/01) như cách 2.',
          [`
SELECT MaGD, SoTK, SoTien
FROM GiaoDich
WHERE NgayGD >= '2017-01-01' AND NgayGD < '2017-01-02'
ORDER BY SoTien DESC;`], BT3('g')),
        SQL('chon', 'Liệt kê các tài khoản (SoTK, MaKH, SoDu, LaiSuat) đang ‘hoạt động’ có lãi suất từ 5 trở lên. Kết quả sắp xếp theo số dư giảm dần.', `
SELECT SoTK, MaKH, SoDu, LaiSuat
FROM TaiKhoan
WHERE TrangThai = N'hoạt động' AND LaiSuat >= 5
ORDER BY SoDu DESC;`,
          '“Từ 5 trở lên” là >= 5 (lấy cả 5). Hai điều kiện cùng đúng → AND.'),
      ],
      b: [
        SQL('gomnhom', 'Liệt kê mã loại giao dịch (MaLGD) cùng với tổng số tiền (SoTien) giao dịch của từng loại giao dịch.', `
SELECT MaLGD, SUM(SoTien) AS TongTien
FROM GiaoDich
GROUP BY MaLGD;`,
          'Chỉ cần bảng GiaoDich vì đề chỉ hỏi MaLGD. Muốn hiện cả loại chưa có giao dịch thì LEFT JOIN từ LoaiGiaoDich.', [], BT3('b')),
        SQL('gomnhom', 'Liệt kê mã loại tài khoản (MaLTK) cùng với tổng số dư (SoDu) của từng loại tài khoản.', `
SELECT MaLTK, SUM(SoDu) AS TongSoDu
FROM TaiKhoan
GROUP BY MaLTK;`,
          'Gom nhóm theo MaLTK, cộng SoDu bằng SUM.', [], BT3('h')),
        SQL('gomnhom', 'Với mỗi khách hàng (MaKH, HoTen), cho biết số tài khoản và tổng số dư của các tài khoản đó (khách hàng chưa có tài khoản thì hiện 0).', `
SELECT KH.MaKH, KH.HoTen, COUNT(TK.SoTK) AS SoTaiKhoan, ISNULL(SUM(TK.SoDu), 0) AS TongSoDu
FROM KhachHang KH LEFT JOIN TaiKhoan TK ON KH.MaKH = TK.MaKH
GROUP BY KH.MaKH, KH.HoTen;`,
          '“Chưa có thì hiện 0” → LEFT JOIN từ KhachHang. Đếm COUNT(TK.SoTK) (không phải COUNT(*), vì khách không có tài khoản vẫn có 1 dòng NULL); SUM của toàn NULL là NULL nên bọc ISNULL(…, 0).'),
      ],
      c: [
        SQL('taphop', 'Cho biết những khách hàng (MaKH, HoTen, CMND) đã mở cả hai loại tài khoản: tiết kiệm (TenLTK= ‘Tiết kiệm’) và thanh toán (TenLTK= ‘Thanh toán’).', `
SELECT KH.MaKH, KH.HoTen, KH.CMND
FROM KhachHang KH JOIN TaiKhoan TK ON KH.MaKH = TK.MaKH
     JOIN LoaiTaiKhoan L ON TK.MaLTK = L.MaLTK
WHERE L.TenLTK = N'Tiết kiệm'
INTERSECT
SELECT KH.MaKH, KH.HoTen, KH.CMND
FROM KhachHang KH JOIN TaiKhoan TK ON KH.MaKH = TK.MaKH
     JOIN LoaiTaiKhoan L ON TK.MaLTK = L.MaLTK
WHERE L.TenLTK = N'Thanh toán';`,
          '“Cả hai” là phép giao: mỗi tài khoản chỉ thuộc một loại, nên TenLTK = N\'Tiết kiệm\' AND TenLTK = N\'Thanh toán\' trên cùng một dòng luôn rỗng.',
          [`
SELECT KH.MaKH, KH.HoTen, KH.CMND
FROM KhachHang KH
WHERE KH.MaKH IN (SELECT TK.MaKH FROM TaiKhoan TK JOIN LoaiTaiKhoan L ON TK.MaLTK = L.MaLTK WHERE L.TenLTK = N'Tiết kiệm')
  AND KH.MaKH IN (SELECT TK.MaKH FROM TaiKhoan TK JOIN LoaiTaiKhoan L ON TK.MaLTK = L.MaLTK WHERE L.TenLTK = N'Thanh toán');`], BT3('c')),
        SQL('taphop', 'Cho biết những khách hàng (MaKH, HoTen, CMND) đã mở cả hai loại tài khoản: thanh toán (TenLTK= ‘Thanh Toan’) và vay (TenLTK= ‘Vay’).', `
SELECT KH.MaKH, KH.HoTen, KH.CMND
FROM KhachHang KH JOIN TaiKhoan TK ON KH.MaKH = TK.MaKH
     JOIN LoaiTaiKhoan L ON TK.MaLTK = L.MaLTK
WHERE L.TenLTK = N'Thanh toán'
INTERSECT
SELECT KH.MaKH, KH.HoTen, KH.CMND
FROM KhachHang KH JOIN TaiKhoan TK ON KH.MaKH = TK.MaKH
     JOIN LoaiTaiKhoan L ON TK.MaLTK = L.MaLTK
WHERE L.TenLTK = N'Vay';`,
          'Đề gốc ghi ‘Thanh Toan’ (không dấu); lời giải viết theo giá trị lưu trong dữ liệu mẫu là N\'Thanh toán\'. Khi đi thi viết đúng chuỗi như đề cho. “Cả hai” → INTERSECT.', [], BT3('i')),
        SQL('taphop', 'Cho biết những khách hàng (MaKH, HoTen) có tài khoản loại ‘Tiết kiệm’ nhưng chưa có tài khoản loại ‘Vay’.', `
SELECT KH.MaKH, KH.HoTen
FROM KhachHang KH JOIN TaiKhoan TK ON KH.MaKH = TK.MaKH
     JOIN LoaiTaiKhoan L ON TK.MaLTK = L.MaLTK
WHERE L.TenLTK = N'Tiết kiệm'
EXCEPT
SELECT KH.MaKH, KH.HoTen
FROM KhachHang KH JOIN TaiKhoan TK ON KH.MaKH = TK.MaKH
     JOIN LoaiTaiKhoan L ON TK.MaLTK = L.MaLTK
WHERE L.TenLTK = N'Vay';`,
          'Dạng “nhưng chưa” → phép trừ (EXCEPT / NOT IN). Viết TenLTK <> N\'Vay\' trên cùng dòng là sai: khách có cả 2 loại vẫn lọt qua dòng tiết kiệm.',
          [`
SELECT DISTINCT KH.MaKH, KH.HoTen
FROM KhachHang KH JOIN TaiKhoan TK ON KH.MaKH = TK.MaKH
     JOIN LoaiTaiKhoan L ON TK.MaLTK = L.MaLTK
WHERE L.TenLTK = N'Tiết kiệm'
  AND KH.MaKH NOT IN (SELECT TK2.MaKH
                      FROM TaiKhoan TK2 JOIN LoaiTaiKhoan L2 ON TK2.MaLTK = L2.MaLTK
                      WHERE L2.TenLTK = N'Vay');`]),
      ],
      d: [
        SQL('nhieunhat', 'Liệt kê thông tin về các giao dịch (MaGD, SoTK, MaLGD, NgayGD, SoTien, NoiDung) với số tiền lớn nhất trong tháng 12 năm 2017.', `
SELECT MaGD, SoTK, MaLGD, NgayGD, SoTien, NoiDung
FROM GiaoDich
WHERE YEAR(NgayGD) = 2017 AND MONTH(NgayGD) = 12
  AND SoTien >= ALL (SELECT SoTien FROM GiaoDich
                     WHERE YEAR(NgayGD) = 2017 AND MONTH(NgayGD) = 12);`,
          'Điều kiện tháng 12/2017 phải có ở cả truy vấn ngoài và truy vấn con; thiếu ở truy vấn con sẽ so với giao dịch lớn nhất mọi thời điểm. >= ALL giữ các giao dịch hòa nhau.',
          [`
SELECT TOP 1 WITH TIES MaGD, SoTK, MaLGD, NgayGD, SoTien, NoiDung
FROM GiaoDich
WHERE YEAR(NgayGD) = 2017 AND MONTH(NgayGD) = 12
ORDER BY SoTien DESC;`], BT3('d')),
        SQL('nhieunhat', 'Liệt kê thông tin các tài khoản (SoTK, MaKH, MaLTK, NgayMo, SoDu, LaiSuat, TrangThai) mở trong tháng 12 năm 2017 có số dư lớn nhất.', `
SELECT SoTK, MaKH, MaLTK, NgayMo, SoDu, LaiSuat, TrangThai
FROM TaiKhoan
WHERE YEAR(NgayMo) = 2017 AND MONTH(NgayMo) = 12
  AND SoDu >= ALL (SELECT SoDu FROM TaiKhoan
                   WHERE YEAR(NgayMo) = 2017 AND MONTH(NgayMo) = 12);`,
          '“Lớn nhất trong tháng 12” → truy vấn con cũng chỉ xét tài khoản mở tháng 12/2017 (dữ liệu mẫu có tài khoản tháng 11 số dư lớn hơn).', [], BT3('j')),
        SQL('nhieunhat', 'Cho biết giao dịch ‘Rút tiền’ (MaGD, SoTK, NgayGD, SoTien) có số tiền nhỏ nhất trong năm 2017.', `
SELECT GD.MaGD, GD.SoTK, GD.NgayGD, GD.SoTien
FROM GiaoDich GD JOIN LoaiGiaoDich L ON GD.MaLGD = L.MaLGD
WHERE L.TenLGD = N'Rút tiền' AND YEAR(GD.NgayGD) = 2017
  AND GD.SoTien <= ALL (SELECT GD2.SoTien
                        FROM GiaoDich GD2 JOIN LoaiGiaoDich L2 ON GD2.MaLGD = L2.MaLGD
                        WHERE L2.TenLGD = N'Rút tiền' AND YEAR(GD2.NgayGD) = 2017);`,
          '“Nhỏ nhất” → <= ALL; truy vấn con phải lọc cùng loại giao dịch và cùng năm.',
          [`
SELECT TOP 1 WITH TIES GD.MaGD, GD.SoTK, GD.NgayGD, GD.SoTien
FROM GiaoDich GD JOIN LoaiGiaoDich L ON GD.MaLGD = L.MaLGD
WHERE L.TenLGD = N'Rút tiền' AND YEAR(GD.NgayGD) = 2017
ORDER BY GD.SoTien ASC;`]),
      ],
      e: [
        SQL('phepchia', 'Liệt kê danh sách các khách hàng (MaKH, HoTen, SoDT) đã mở tất cả các loại tài khoản.', `
SELECT KH.MaKH, KH.HoTen, KH.SoDT
FROM KhachHang KH
WHERE NOT EXISTS (
    SELECT * FROM LoaiTaiKhoan L
    WHERE NOT EXISTS (SELECT * FROM TaiKhoan TK
                      WHERE TK.MaKH = KH.MaKH AND TK.MaLTK = L.MaLTK));`,
          'Phép chia: không tồn tại loại tài khoản nào mà khách hàng chưa mở. Cách 2 đếm số loại khác nhau khách đã mở rồi so với tổng số loại.',
          [`
SELECT KH.MaKH, KH.HoTen, KH.SoDT
FROM KhachHang KH JOIN TaiKhoan TK ON KH.MaKH = TK.MaKH
GROUP BY KH.MaKH, KH.HoTen, KH.SoDT
HAVING COUNT(DISTINCT TK.MaLTK) = (SELECT COUNT(*) FROM LoaiTaiKhoan);`], BT3('e')),
        SQL('phepchia', 'Liệt kê danh sách các tài khoản (SoTK, SoDu, TrangThai) đã thực hiện tất cả các loại giao dịch.', `
SELECT TK.SoTK, TK.SoDu, TK.TrangThai
FROM TaiKhoan TK
WHERE NOT EXISTS (
    SELECT * FROM LoaiGiaoDich L
    WHERE NOT EXISTS (SELECT * FROM GiaoDich GD
                      WHERE GD.SoTK = TK.SoTK AND GD.MaLGD = L.MaLGD));`,
          'Tập bị chia là LoaiGiaoDich; bảng trung gian là GiaoDich (nối theo SoTK và MaLGD).',
          [`
SELECT TK.SoTK, TK.SoDu, TK.TrangThai
FROM TaiKhoan TK JOIN GiaoDich GD ON TK.SoTK = GD.SoTK
GROUP BY TK.SoTK, TK.SoDu, TK.TrangThai
HAVING COUNT(DISTINCT GD.MaLGD) = (SELECT COUNT(*) FROM LoaiGiaoDich);`], BT3('k')),
        SQL('phepchia', 'Cho biết những loại giao dịch (MaLGD, TenLGD) mà tất cả các tài khoản loại ‘Thanh toán’ đang ‘hoạt động’ đều đã từng thực hiện.', `
SELECT L.MaLGD, L.TenLGD
FROM LoaiGiaoDich L
WHERE NOT EXISTS (
    SELECT * FROM TaiKhoan TK JOIN LoaiTaiKhoan LT ON TK.MaLTK = LT.MaLTK
    WHERE LT.TenLTK = N'Thanh toán' AND TK.TrangThai = N'hoạt động'
      AND NOT EXISTS (SELECT * FROM GiaoDich GD
                      WHERE GD.SoTK = TK.SoTK AND GD.MaLGD = L.MaLGD));`,
          'Phép chia “ngược”: đối tượng cần tìm là loại giao dịch, tập bị chia là các tài khoản thanh toán đang hoạt động.'),
      ],
      f: [
        SQL('nhieunhat', 'Liệt kê những loại tài khoản (MaLTK, TenLTK) được mở nhiều nhất trong năm 2016.', `
SELECT L.MaLTK, L.TenLTK
FROM LoaiTaiKhoan L JOIN TaiKhoan TK ON L.MaLTK = TK.MaLTK
WHERE YEAR(TK.NgayMo) = 2016
GROUP BY L.MaLTK, L.TenLTK
HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM TaiKhoan
                        WHERE YEAR(NgayMo) = 2016
                        GROUP BY MaLTK);`,
          'Truy vấn con cũng phải lọc năm 2016. Dữ liệu mẫu có 2 loại hòa nhau nên TOP 1 thiếu WITH TIES sẽ mất 1 loại.',
          [`
SELECT TOP 1 WITH TIES L.MaLTK, L.TenLTK
FROM LoaiTaiKhoan L JOIN TaiKhoan TK ON L.MaLTK = TK.MaLTK
WHERE YEAR(TK.NgayMo) = 2016
GROUP BY L.MaLTK, L.TenLTK
ORDER BY COUNT(*) DESC;`], BT3('f')),
        SQL('nhieunhat', 'Liệt kê các khách hàng (MaKH, HoTen) có số lượng tài khoản ‘chưa kích hoạt’ nhiều nhất.', `
SELECT KH.MaKH, KH.HoTen
FROM KhachHang KH JOIN TaiKhoan TK ON KH.MaKH = TK.MaKH
WHERE TK.TrangThai = N'chưa kích hoạt'
GROUP BY KH.MaKH, KH.HoTen
HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM TaiKhoan
                        WHERE TrangThai = N'chưa kích hoạt'
                        GROUP BY MaKH);`,
          'Lọc trạng thái ở WHERE trước khi đếm, và lọc giống hệt trong truy vấn con.', [], BT3('l')),
        SQL('nhieunhat', 'Cho biết khách hàng (MaKH, HoTen) có nhiều giao dịch nhất trong năm 2017.', `
SELECT KH.MaKH, KH.HoTen
FROM KhachHang KH JOIN TaiKhoan TK ON KH.MaKH = TK.MaKH
     JOIN GiaoDich GD ON TK.SoTK = GD.SoTK
WHERE YEAR(GD.NgayGD) = 2017
GROUP BY KH.MaKH, KH.HoTen
HAVING COUNT(*) >= ALL (SELECT COUNT(*)
                        FROM TaiKhoan TK2 JOIN GiaoDich GD2 ON TK2.SoTK = GD2.SoTK
                        WHERE YEAR(GD2.NgayGD) = 2017
                        GROUP BY TK2.MaKH);`,
          'Giao dịch gắn với tài khoản, tài khoản gắn với khách hàng → nối 3 bảng rồi đếm theo khách (gộp mọi tài khoản của khách).'),
      ],
    },
  };

  /* ================= GEN_LT: RBTV ================= */
  const rbtv = {
    benhvien: [
      ref('2021-1/1.1'),
      RB('Thời điểm bắt đầu phụ trách (BATDAUPT) của bác sĩ phải nằm trong khoảng thời gian khám bệnh (từ BATDAU đến KETTHUC) của lần khám đó.', {
        boiCanh: 'PHUTRACH, KHAMBENH',
        noiDung: '∀pt ∈ PHUTRACH, ∃kb ∈ KHAMBENH:\n   pt.MAKB = kb.MAKB ∧ kb.BATDAU ≤ pt.BATDAUPT ≤ kb.KETTHUC',
        bang: [['KHAMBENH', '−', '−', '+(BATDAU, KETTHUC)'], ['PHUTRACH', '+', '−', '+(BATDAUPT)']],
        ghiChu: [
          'Thêm KHAMBENH là “−”: lần khám mới chưa có bác sĩ phụ trách nào.',
          'Xóa không làm vi phạm: xóa PHUTRACH chỉ bớt bộ cần kiểm; xóa KHAMBENH đang được tham chiếu bị khóa ngoại chặn.',
          'MAKB là một phần khóa chính của PHUTRACH và là khóa chính của KHAMBENH nên không sửa được.',
        ],
      }),
      RB('Chỉ những lần khám có kết luận (KETLUAN) là ‘Chỉ định phẫu thuật’ mới được có phẫu thuật.', {
        boiCanh: 'KHAMBENH, PHAUTHUAT',
        noiDung: '∀pt ∈ PHAUTHUAT, ∃kb ∈ KHAMBENH:\n   pt.MAKB = kb.MAKB ∧ kb.KETLUAN = ‘Chỉ định phẫu thuật’',
        bang: [['KHAMBENH', '−', '−', '+(KETLUAN)'], ['PHAUTHUAT', '+', '−', '+(MAKB)']],
        ghiChu: [
          'Thêm KHAMBENH là “−”: lần khám mới chưa có ca phẫu thuật nào.',
          'Sửa KETLUAN của lần khám đã có phẫu thuật sang kết luận khác sẽ vi phạm; sửa PHAUTHUAT.MAKB có thể chuyển ca sang lần khám không chỉ định.',
          'Khóa chính (MAKB, MAPT) không được sửa.',
        ],
      }),
      RB('Ngày hẹn tái khám (TAIKHAM), nếu có, phải sau thời gian kết thúc khám bệnh (KETTHUC).', {
        boiCanh: 'KHAMBENH',
        noiDung: '∀kb ∈ KHAMBENH:\n   kb.TAIKHAM ≠ NULL ⇒ kb.TAIKHAM > kb.KETTHUC',
        bang: [['KHAMBENH', '+', '−', '+(TAIKHAM, KETTHUC)']],
        ghiChu: [
          'RBTV liên thuộc tính trên một quan hệ: chỉ cần kiểm khi thêm, hoặc khi sửa TAIKHAM / KETTHUC.',
          'Xóa một lần khám không làm vi phạm. Khóa chính MAKB không được sửa.',
        ],
      }),
    ],
    canho: [
      ref('2223-1/1.1'), ref('2223-2/1.1'),
      RB('Số tiền phải trả trước (SOTIENTT) của mỗi lượt trả góp phải bằng giá căn hộ (GIA) nhân với tỉ lệ phần trăm trả trước (PHANTRAMTT) của hình thức trả góp, chia cho 100.', {
        boiCanh: 'TRAGOP, CANHO, HINHTHUCTG',
        noiDung: '∀tg ∈ TRAGOP, ∃ch ∈ CANHO, ∃ht ∈ HINHTHUCTG:\n   tg.MACH = ch.MACH ∧ tg.MAHT = ht.MAHT ∧ tg.SOTIENTT = ch.GIA × ht.PHANTRAMTT / 100',
        bang: [['CANHO', '−', '−', '+(GIA)'], ['HINHTHUCTG', '−', '−', '+(PHANTRAMTT)'], ['TRAGOP', '+', '−', '+(MACH, MAHT, SOTIENTT)']],
        ghiChu: [
          'Thêm CANHO / HINHTHUCTG là “−”: căn hộ hoặc hình thức mới chưa có lượt trả góp nào.',
          'Sửa GIA của căn hộ (hoặc PHANTRAMTT của hình thức) đã bán trả góp làm số tiền trả trước không còn đúng.',
          'Khóa chính (MACH, MAHT, MATG) không được sửa.',
        ],
      }),
      RB('Khách hàng chỉ được mua căn hộ trả góp khi đã đủ 18 tuổi (tính tại ngày mua).', {
        boiCanh: 'KHACHHANG, TRAGOP',
        noiDung: '∀tg ∈ TRAGOP, ∃kh ∈ KHACHHANG:\n   tg.MAKH = kh.MAKH ∧ tg.NGAYMUA ≥ kh.NGAYSINH + 18 năm',
        bang: [['KHACHHANG', '−', '−', '+(NGAYSINH)'], ['TRAGOP', '+', '−', '+(MAKH, NGAYMUA)']],
        ghiChu: [
          'Thêm KHACHHANG là “−”: khách mới chưa mua căn nào.',
          'Có thể viết điều kiện tuổi là DATEADD(year, 18, kh.NGAYSINH) ≤ tg.NGAYMUA; viết YEAR(NGAYMUA) − YEAR(NGAYSINH) ≥ 18 thường được chấp nhận nhưng chưa xét tới ngày, tháng.',
          'Khóa chính (MAKH, MATG) không được sửa.',
        ],
      }),
    ],
    nckh: [
      ref('2324-1/1.1'), ref('2324-2/1.1'),
      RB('Tổng tỷ lệ % đóng góp (DongGopDT) của các nhân viên tham gia cùng một đề tài không được vượt quá 100.', {
        boiCanh: 'DETAI, THAMGIADT',
        noiDung: '∀dt ∈ DETAI:\n   Σ(tg ∈ THAMGIADT : tg.MaDT = dt.MaDT)(tg.DongGopDT) ≤ 100',
        bang: [['DETAI', '−', '−', '−'], ['THAMGIADT', '+', '−', '+(DongGopDT)']],
        ghiChu: [
          'Thêm DETAI là “−”: đề tài mới chưa có ai tham gia (tổng = 0).',
          'Xóa THAMGIADT chỉ làm tổng giảm nên “−”.',
          'MaNV, MaDT là khóa chính của THAMGIADT nên không sửa được; chỉ sửa DongGopDT mới làm đổi tổng.',
        ],
      }),
      RB('Ngày chấp nhận (NgayCN) của một bài báo khoa học phải lớn hơn hoặc bằng ngày bắt đầu (NgayBD) của đề tài mà bài báo đó là sản phẩm.', {
        boiCanh: 'DETAI, BAIBAOKH',
        noiDung: '∀bb ∈ BAIBAOKH, ∀dt ∈ DETAI:\n   bb.MaDT = dt.MaDT ⇒ bb.NgayCN ≥ dt.NgayBD',
        bang: [['DETAI', '−', '−', '+(NgayBD)'], ['BAIBAOKH', '+', '−', '+(NgayCN, MaDT)']],
        ghiChu: [
          'Thêm DETAI là “−”: đề tài mới chưa có bài báo nào.',
          'Viết ∀ … ⇒ (không phải ∃) vì bài báo có thể không thuộc đề tài nào (MaDT để trống).',
          'Khóa chính (MaDT, MaBB) không được sửa.',
        ],
      }),
    ],
    datve: [
      ref('2425-1/1.1'), ref('2425-2/1.1'),
      RB('Mỗi chi tiết đặt vé chỉ được đặt loại vé (MaLV) thuộc lịch bay mà lượt đặt vé chứa chi tiết đó đã đặt.', {
        boiCanh: 'DATVE, CTDV, LOAIVE',
        noiDung: '∀ct ∈ CTDV, ∃dv ∈ DATVE, ∃lv ∈ LOAIVE:\n   ct.MaDV = dv.MaDV ∧ ct.MaLV = lv.MaLV ∧ lv.MaLB = dv.MaLB',
        bang: [['DATVE', '−', '−', '+(MaLB)'], ['LOAIVE', '−', '−', '+(MaLB)'], ['CTDV', '+', '−', '+(MaDV, MaLV)']],
        ghiChu: [
          'Đây chính là phần “Lưu ý” trong tân từ của CTDV.',
          'Thêm DATVE / LOAIVE là “−”: lượt đặt hoặc loại vé mới chưa có chi tiết nào.',
          'Khóa chính (MaDV, MaLV, MaCTDV) không được sửa.',
        ],
      }),
      RB('Tổng tiền thanh toán (TongTienTT) của một lượt đặt vé phải bằng tổng giá vé thực tế (GiaVeTT) của các chi tiết đặt vé thuộc lượt đặt vé đó.', {
        boiCanh: 'DATVE, CTDV',
        noiDung: '∀dv ∈ DATVE:\n   dv.TongTienTT = Σ(ct ∈ CTDV : ct.MaDV = dv.MaDV)(ct.GiaVeTT)',
        bang: [['DATVE', '+', '−', '+(TongTienTT)'], ['CTDV', '+', '+', '+(MaDV, GiaVeTT)']],
        ghiChu: [
          'Thêm DATVE là “+”: lượt đặt mới chưa có chi tiết nên TongTienTT phải bằng 0.',
          'Thêm, xóa CTDV hoặc sửa GiaVeTT / MaDV đều làm tổng thay đổi.',
          'Khóa chính (MaDV, MaCTDV) không được sửa.',
        ],
      }),
    ],
    thetk: [
      RB('Khách hàng chỉ được mở tài khoản (SoTK) khi khách hàng có tuổi từ 14 trở lên.', {
        boiCanh: 'KhachHang, TaiKhoan',
        noiDung: '∀tk ∈ TaiKhoan, ∃kh ∈ KhachHang:\n   tk.MaKH = kh.MaKH ∧ tk.NgayMo ≥ kh.NgaySinh + 14 năm',
        bang: [['KhachHang', '−', '−', '+(NgaySinh)'], ['TaiKhoan', '+', '−', '+(MaKH, NgayMo)']],
        ghiChu: [
          'Thêm KhachHang là “−”: khách mới chưa có tài khoản nào.',
          'Điều kiện tuổi có thể viết YEAR(tk.NgayMo) − YEAR(kh.NgaySinh) ≥ 14 (thường được chấp nhận, nhưng chưa xét tới ngày, tháng).',
          'Khóa chính (MaKH, SoTK) không được sửa.',
        ],
      }, 'BT3 – đề 1 cuối kỳ HK1 2017-2018'),
      RB('Thời điểm giao dịch (NgayGD) của một tài khoản (SoTK) phải lớn hơn hoặc bằng ngày mở tài khoản đó (NgayMo).', {
        boiCanh: 'TaiKhoan, GiaoDich',
        noiDung: '∀gd ∈ GiaoDich, ∃tk ∈ TaiKhoan:\n   gd.SoTK = tk.SoTK ∧ gd.NgayGD ≥ tk.NgayMo',
        bang: [['TaiKhoan', '−', '−', '+(NgayMo)'], ['GiaoDich', '+', '−', '+(SoTK, NgayGD)']],
        ghiChu: [
          'Thêm TaiKhoan là “−”: tài khoản mới chưa có giao dịch.',
          'Sửa NgayMo của tài khoản về sau ngày đã có giao dịch sẽ vi phạm.',
          'Khóa chính (SoTK, MaGD) không được sửa.',
        ],
      }, 'BT3 – đề 2 cuối kỳ HK1 2017-2018'),
      RB('Tài khoản có trạng thái ‘chưa kích hoạt’ thì không được có giao dịch nào.', {
        boiCanh: 'TaiKhoan, GiaoDich',
        noiDung: '∀tk ∈ TaiKhoan:\n   tk.TrangThai = ‘chưa kích hoạt’ ⇒ ¬∃gd ∈ GiaoDich : gd.SoTK = tk.SoTK',
        bang: [['TaiKhoan', '−(*)', '−', '+(TrangThai)'], ['GiaoDich', '+', '−', '+(SoTK)']],
        ghiChu: [
          '(*) Thêm TaiKhoan: tài khoản mới chưa có giao dịch nên dù “chưa kích hoạt” cũng không vi phạm.',
          'Sửa TrangThai của tài khoản đã có giao dịch về ‘chưa kích hoạt’ sẽ vi phạm.',
          'Khóa chính (SoTK, MaGD) không được sửa.',
        ],
      }),
      RB('Số tiền của mỗi giao dịch ‘Rút tiền’ không được lớn hơn số dư (SoDu) của tài khoản thực hiện giao dịch.', {
        boiCanh: 'GiaoDich, LoaiGiaoDich, TaiKhoan',
        noiDung: '∀gd ∈ GiaoDich, ∃lgd ∈ LoaiGiaoDich, ∃tk ∈ TaiKhoan:\n   gd.MaLGD = lgd.MaLGD ∧ gd.SoTK = tk.SoTK ∧ (lgd.TenLGD = ‘Rút tiền’ ⇒ gd.SoTien ≤ tk.SoDu)',
        bang: [['LoaiGiaoDich', '−', '−', '+(TenLGD)'], ['TaiKhoan', '−', '−', '+(SoDu)'], ['GiaoDich', '+', '−', '+(SoTK, MaLGD, SoTien)']],
        ghiChu: [
          'Câu tự soạn: so với số dư hiện lưu trong TaiKhoan.',
          'Thêm LoaiGiaoDich / TaiKhoan là “−”: chưa có giao dịch nào tham chiếu.',
          'Khóa chính (MaLGD, SoTK, MaGD) không được sửa.',
        ],
      }),
    ],
  };

  const GEN_LT = { schemas: ['benhvien', 'canho', 'nckh', 'datve', 'thetk'], schemaDefs: { thetk }, sql, rbtv };

  /* ================= GEN_TH ================= */
  const TRG = (q, sol, note, bang, tests) => ({ kind: 'rbtv', dang: 'trigger', q, sol, note, bang, tests });
  const CK = (q, sol, note, bang, tests) => ({ kind: 'rbtv', dang: 'check', q, sol, note, bang, tests });
  const Q = (dang, q, sol, note, alt) => ({ kind: 'query', dang, q, sol: sol.trim(), note, alt: (alt || []).map(a => a.trim()) });
  const th = (key, nhan, ddl, rbtv, query) => {
    const S = SCHEMAS_TH[key];
    return { text: `${nhan}: ${S.ten} – ${S.rels.map(r => r.ten).join(', ')}`, ddlTask: ref(ddl), rbtv, query };
  };

  const GEN_TH = {
    qlpt2: th('qlpt2', 'Đề 2024-2025 (mã 101–202)', '2425-201/1',
      ['2425-101', '2425-102', '2425-201', '2425-202'].flatMap(e => refs(e, '2.1 2.2 2.3')),
      ['2425-101', '2425-102', '2425-201', '2425-202'].flatMap(e => refs(e, '3.1 3.2 3.3 3.4 3.5'))),
    qlkb: th('qlkb', 'Đề 2024-2025 (mã 301–302)', '2425-301/1',
      ['2425-301', '2425-302'].flatMap(e => refs(e, '2.1 2.2 2.3')),
      ['2425-301', '2425-302'].flatMap(e => refs(e, '3.1 3.2 3.3 3.4 3.5'))),

    t10d1: th('t10d1', 'Tuần 10 – Đề 1', 't10-1/1', [
      ...refs('t10-1', '2.1 2.2'),
      CK('Số lượng (SoLuong) của mỗi lần phát hành phải lớn hơn 0.',
        CHK('PHATHANH', 'CK_PHATHANH_SoLuong', 'SoLuong > 0'),
        NOTE_CHK + 'Thêm một lần phát hành với SoLuong = 0 sẽ bị chặn (lỗi 547).',
        [['PHATHANH', '+', '−', '+ (SoLuong)']], [
          T(`INSERT INTO PHATHANH VALUES ('PH90', 'S01', '20240101', 100, 'Trẻ');\nSELECT MaPH, SoLuong FROM PHATHANH WHERE MaPH = 'PH90';`, { kq: 'Thêm được.' }),
          FAIL(`INSERT INTO PHATHANH VALUES ('PH91', 'S01', '20240101', 0, 'Trẻ');`),
        ]),
    ], [
      ...refs('t10-1', '3.1 3.2 3.3'),
      Q('gomnhom', 'Với mỗi nhà xuất bản, cho biết tổng số lượng sách đã phát hành.', `
SELECT NhaXuatBan, SUM(SoLuong) AS TongSoLuong
FROM PHATHANH
GROUP BY NhaXuatBan;`,
        'Gom nhóm theo NhaXuatBan rồi cộng SoLuong. Nếu hiểu “số lượng” là số lần phát hành thì đổi thành COUNT(*).'),
      Q('taphop', 'Tìm sách (MaSach, TenSach) do nhà xuất bản Trẻ phát hành nhưng chưa từng được nhà xuất bản Kim Đồng phát hành.', `
SELECT s.MaSach, s.TenSach
FROM SACH s
WHERE s.MaSach IN (SELECT MaSach FROM PHATHANH WHERE NhaXuatBan = 'Trẻ')
  AND s.MaSach NOT IN (SELECT MaSach FROM PHATHANH WHERE NhaXuatBan = 'Kim Đồng');`,
        'Tập 1: sách NXB Trẻ phát hành; tập 2: sách NXB Kim Đồng phát hành; lấy hiệu (NOT IN hoặc EXCEPT).', [`
SELECT s.MaSach, s.TenSach
FROM SACH s JOIN PHATHANH ph ON ph.MaSach = s.MaSach
WHERE ph.NhaXuatBan = 'Trẻ'
EXCEPT
SELECT s.MaSach, s.TenSach
FROM SACH s JOIN PHATHANH ph ON ph.MaSach = s.MaSach
WHERE ph.NhaXuatBan = 'Kim Đồng';`]),
    ]),

    t10d2: th('t10d2', 'Tuần 10 – Đề 2', 't10-2/1', [
      ...refs('t10-2', '2.1 2.2'),
      CK('Ngày về (NgayVe) của một lần phân công phải lớn hơn hoặc bằng ngày đi (NgayDi).',
        CHK('PHANCONG', 'CK_PHANCONG_NgayVe', 'NgayVe >= NgayDi'),
        NOTE_CHK + 'CHECK so sánh được hai cột của cùng một dòng nên không cần trigger.',
        [['PHANCONG', '+', '−', '+ (NgayDi, NgayVe)']], [
          T(`INSERT INTO PHANCONG VALUES ('PC90', 'NV01', 'X01', '20240701', '20240702', 'Quận 1');\nSELECT MaPC, NgayDi, NgayVe FROM PHANCONG WHERE MaPC = 'PC90';`, { kq: 'Thêm được.' }),
          FAIL(`INSERT INTO PHANCONG VALUES ('PC91', 'NV01', 'X01', '20240710', '20240705', 'Quận 1');`),
        ]),
    ], [
      ...refs('t10-2', '3.1 3.2 3.3'),
      Q('gomnhom', 'Với mỗi loại xe, cho biết số lần được phân công.', `
SELECT x.LoaiXe, COUNT(pc.MaPC) AS SoLan
FROM XE x
LEFT JOIN PHANCONG pc ON pc.MaXe = x.MaXe
GROUP BY x.LoaiXe;`,
        'Gom nhóm theo LoaiXe (nhiều xe cùng loại gộp chung). LEFT JOIN + COUNT(pc.MaPC) để loại xe chưa được phân công vẫn hiện 0.'),
      Q('taphop', 'Tìm nhân viên (MaNV, HoTen) chưa từng được phân công lái xe loại Toyota.', `
SELECT nv.MaNV, nv.HoTen
FROM NHANVIEN nv
WHERE nv.MaNV NOT IN (SELECT pc.MaNV
                      FROM PHANCONG pc
                      JOIN XE x ON x.MaXe = pc.MaXe
                      WHERE x.LoaiXe = 'Toyota');`,
        'Dạng “chưa từng”: mọi nhân viên trừ những người đã lái Toyota. Viết JOIN + WHERE LoaiXe <> \'Toyota\' là sai: người lái cả Toyota lẫn xe khác vẫn lọt.', [`
SELECT nv.MaNV, nv.HoTen
FROM NHANVIEN nv
WHERE NOT EXISTS (SELECT *
                  FROM PHANCONG pc
                  JOIN XE x ON x.MaXe = pc.MaXe
                  WHERE pc.MaNV = nv.MaNV AND x.LoaiXe = 'Toyota');`]),
    ]),

    t10d3: th('t10d3', 'Tuần 10 – Đề 3', 't10-3/1', [
      ...refs('t10-3', '2.1 2.2'),
      TRG('Ngày thuê sách (NgayThue) phải lớn hơn ngày sinh của độc giả.',
        CHECK_TRG('trg_PHIEUTHUE_NgayThue', 'PHIEUTHUE', 'INSERT, UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN DOCGIA dg ON dg.MaDG = i.MaDG
               WHERE i.NgayThue <= dg.NgaySinh`, 'Ngày thuê phải lớn hơn ngày sinh của độc giả!') + '\nGO\n' +
        CHECK_TRG('trg_DOCGIA_NgaySinh', 'DOCGIA', 'UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN PHIEUTHUE pt ON pt.MaDG = i.MaDG
               WHERE pt.NgayThue <= i.NgaySinh`, 'Độc giả đã có phiếu thuê trước ngày sinh mới!'),
        'Ràng buộc liên quan hệ (PHIEUTHUE và DOCGIA) nên phải dùng trigger. Theo bảng tầm ảnh hưởng cần 2 trigger: thêm/sửa phiếu thuê, sửa ngày sinh độc giả.',
        [['DOCGIA', '−', '−', '+ (NgaySinh)'], ['PHIEUTHUE', '+', '−', '+ (NgayThue, MaDG)']], [
          T(`INSERT INTO PHIEUTHUE VALUES ('PT90', 'DG05', '20240101', '20240105', 0);\nSELECT MaPT, NgayThue FROM PHIEUTHUE WHERE MaPT = 'PT90';`, { kq: 'Thêm được.' }),
          FAIL(`INSERT INTO PHIEUTHUE VALUES ('PT91', 'DG05', '19990101', '19990105', 0);   -- DG05 sinh năm 2000`),
          FAIL(`UPDATE DOCGIA SET NgaySinh = '20080101' WHERE MaDG = 'DG01';   -- DG01 đã thuê năm 2007`),
        ]),
    ], [
      ...refs('t10-3', '3.1 3.2 3.3'),
      Q('gomnhom', 'Với mỗi độc giả (MaDG, HoTen), cho biết số phiếu thuê trong năm 2007 (độc giả không thuê thì ghi 0).', `
SELECT dg.MaDG, dg.HoTen, COUNT(pt.MaPT) AS SoPhieu
FROM DOCGIA dg
LEFT JOIN PHIEUTHUE pt ON pt.MaDG = dg.MaDG AND YEAR(pt.NgayThue) = 2007
GROUP BY dg.MaDG, dg.HoTen;`,
        'Điều kiện năm đặt trong ON của LEFT JOIN; đặt ở WHERE sẽ loại mất độc giả không thuê năm 2007 (mất dòng 0). Dữ liệu mẫu có phiếu thuê ngày 28/12/2006 không được tính.'),
      Q('taphop', 'Tìm sách (MaSach, TenSach) thuộc thể loại “Văn học” được thuê trong năm 2007 nhưng không được thuê trong năm 2008.', `
SELECT s.MaSach, s.TenSach
FROM SACH s
WHERE s.TheLoai = 'Văn học'
  AND s.MaSach IN (SELECT ct.MaSach
                   FROM CHITIET_PT ct
                   JOIN PHIEUTHUE pt ON pt.MaPT = ct.MaPT
                   WHERE YEAR(pt.NgayThue) = 2007)
  AND s.MaSach NOT IN (SELECT ct.MaSach
                       FROM CHITIET_PT ct
                       JOIN PHIEUTHUE pt ON pt.MaPT = ct.MaPT
                       WHERE YEAR(pt.NgayThue) = 2008);`,
        'Năm thuê nằm ở PHIEUTHUE, sách nằm ở CHITIET_PT nên mỗi tập đều nối 2 bảng. Có thể viết EXCEPT thay cho NOT IN.'),
    ]),

    t10d4: th('t10d4', 'Tuần 10 – Đề 4', 't10-4/1', [
      ...refs('t10-4', '2.1 2.2'),
      CK('Ngày trả (NgayTra) của phiếu thuê phải lớn hơn hoặc bằng ngày thuê (NgayThue).',
        CHK('PHIEUTHUE', 'CK_PHIEUTHUE_NgayTra', 'NgayTra >= NgayThue'),
        NOTE_CHK + 'Hai cột cùng một dòng nên dùng CHECK.',
        [['PHIEUTHUE', '+', '−', '+ (NgayThue, NgayTra)']], [
          T(`INSERT INTO PHIEUTHUE VALUES ('PT90', 'KH02', '20240701', '20240703', 1);\nSELECT MaPT, NgayThue, NgayTra FROM PHIEUTHUE WHERE MaPT = 'PT90';`, { kq: 'Thêm được.' }),
          FAIL(`INSERT INTO PHIEUTHUE VALUES ('PT91', 'KH02', '20240710', '20240705', 1);`),
        ]),
    ], [
      ...refs('t10-4', '3.1 3.2 3.3'),
      Q('gomnhom', 'Với mỗi thể loại băng đĩa, cho biết số lượt băng đĩa được thuê.', `
SELECT bd.TheLoai, COUNT(ct.MaPT) AS SoLuot
FROM BANG_DIA bd
LEFT JOIN CHITIET_PM ct ON ct.MaBD = bd.MaBD
GROUP BY bd.TheLoai;`,
        'Mỗi dòng CHITIET_PM là một lượt thuê một băng đĩa. LEFT JOIN + COUNT(ct.MaPT) để thể loại chưa ai thuê vẫn hiện 0.'),
      Q('taphop', 'Tìm khách hàng (MaKH, HoTen) đã thuê băng đĩa thể loại “phim tình cảm” nhưng chưa từng thuê “phim hoạt hình”.', `
SELECT kh.MaKH, kh.HoTen
FROM KHACHHANG kh
WHERE kh.MaKH IN (SELECT pt.MaKH
                  FROM PHIEUTHUE pt
                  JOIN CHITIET_PM ct ON ct.MaPT = pt.MaPT
                  JOIN BANG_DIA bd ON bd.MaBD = ct.MaBD
                  WHERE bd.TheLoai = 'phim tình cảm')
  AND kh.MaKH NOT IN (SELECT pt.MaKH
                      FROM PHIEUTHUE pt
                      JOIN CHITIET_PM ct ON ct.MaPT = pt.MaPT
                      JOIN BANG_DIA bd ON bd.MaBD = ct.MaBD
                      WHERE bd.TheLoai = 'phim hoạt hình');`,
        'Thể loại nằm ở BANG_DIA, khách nằm ở PHIEUTHUE → mỗi tập nối 3 bảng. Xét theo khách (gộp mọi phiếu thuê), không xét từng phiếu.'),
    ]),

    casi: th('casi', 'Đề 2023-2024 (đề số 2)', '2324-2/1', [
      ...refs('2324-2', '2a 2b'),
      TRG('Ngày sáng tác (NgayST) của bài hát phải lớn hơn ngày sinh của tác giả.',
        CHECK_TRG('trg_BAIHAT_NgayST', 'BAIHAT', 'INSERT, UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN TACGIA tg ON tg.MaTG = i.MaTG
               WHERE i.NgayST <= tg.NgSinh`, 'Ngày sáng tác phải lớn hơn ngày sinh của tác giả!') + '\nGO\n' +
        CHECK_TRG('trg_TACGIA_NgSinh_BH', 'TACGIA', 'UPDATE',
          `SELECT 1
               FROM inserted i
               JOIN BAIHAT bh ON bh.MaTG = i.MaTG
               WHERE bh.NgayST <= i.NgSinh`, 'Tác giả đã có bài hát sáng tác trước ngày sinh mới!'),
        'Ràng buộc liên quan hệ (BAIHAT và TACGIA). Theo bảng tầm ảnh hưởng: thêm/sửa bài hát (NgayST, MaTG) và sửa ngày sinh tác giả.',
        [['TACGIA', '−', '−', '+ (NgSinh)'], ['BAIHAT', '+', '−', '+ (NgayST, MaTG)']], [
          T(`INSERT INTO BAIHAT VALUES ('BH90', 'Bài hát mới', '20240101', 'TG01');\nSELECT MaBH, NgayST FROM BAIHAT WHERE MaBH = 'BH90';`, { kq: 'Thêm được.' }),
          FAIL(`INSERT INTO BAIHAT VALUES ('BH91', 'Bài hát cũ', '19300101', 'TG01');   -- TG01 sinh năm 1939`),
          FAIL(`UPDATE TACGIA SET NgSinh = '19700101' WHERE MaTG = 'TG01';   -- TG01 có bài sáng tác năm 1960`),
        ]),
    ], refs('2324-2', '3a 3b 3c 3d 3e 3f')),
  };

  const api = { GEN_LT, GEN_TH };
  if (node) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
