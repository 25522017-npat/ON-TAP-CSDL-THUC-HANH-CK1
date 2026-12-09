# Ôn thi CSDL cuối kỳ – Lý thuyết & Thực hành

Xem trực tuyến (sau khi bật GitHub Pages): https://25522017-npat.github.io/ON-TAP-CSDL-THUC-HANH-CK1/

Trang web tĩnh (HTML + CSS + JavaScript thuần, không cần cài gì, chạy offline) để ôn thi cuối kỳ môn Cơ sở dữ liệu (IT004), chia rõ 2 nhánh **Lý thuyết** và **Thực hành**, cộng một trang **Luyện tập** dùng chung.

## Các trang

| Trang | Nhánh | Nội dung |
|---|---|---|
| `index.html` | – | Trang chủ, lối vào 2 nhánh và trang luyện tập |
| `ly-thuyet.html` | Lý thuyết | Học theo chương: tóm tắt Ch1–3, SQL viết tay 6 dạng, ràng buộc toàn vẹn (RBTV), phụ thuộc hàm – khóa – dạng chuẩn, máy tính phụ thuộc hàm giải từng bước |
| `dang-bai.html` | Lý thuyết | Khung đề cuối kỳ: ma trận dạng câu SQL của 8 đề, từ khóa trong đề → kỹ thuật SQL, mẫu trình bày RBTV, các bước giải câu phụ thuộc hàm, chia thời gian 90 phút |
| `de-ly-thuyet.html` | Lý thuyết | 8 mã đề lý thuyết 2020 → 2025 chép nguyên văn, lời giải RBTV, SQL đã chạy thật trên SQL Server, phụ thuộc hàm giải từng bước, gợi ý chia điểm |
| `thuc-hanh.html` | Thực hành | Bài học SQL Server: 17 phần từ DDL, ràng buộc, DML, SELECT, JOIN, truy vấn lồng, GROUP BY, phép chia, trigger, T-SQL… kèm **16 mô phỏng** bấm thử được |
| `de-thi.html` | Thực hành | Đề tổng hợp “Quản lý quán cà phê” (QLCF): 66 câu, mỗi câu có lời giải, giải thích và kết quả chạy thật |
| `de-thuc-hanh.html` | Thực hành | 11 mã đề thực hành (HK1 2024-2025, HK1 2023-2024, đề mẫu Bài thực hành số 10) chép nguyên văn, lời giải T-SQL đã chạy thật, lệnh thử ràng buộc, file `.sql` tải về |
| `luyen-tap.html` | Chung | Trắc nghiệm 225 câu theo chương (Ch1–6) có giải thích; thi thử đề thật có đồng hồ; **gen đề mới** lý thuyết / thực hành theo mã; mục câu sai; thống kê tiến độ |

### Trang luyện tập

- **Trắc nghiệm**: chọn chương và số câu; bấm là biết đúng/sai kèm giải thích và nguồn slide. Câu chưa làm được ưu tiên ra trước, câu sai tự vào mục “Câu sai”.
- **Thi thử**: đồng hồ đếm ngược (90 phút đề lý thuyết, 75 hoặc 60 phút đề thực hành). Bài làm lưu liên tục, tải lại trang không mất; hết giờ bài tự nộp.
- **Chấm điểm**: câu phụ thuộc hàm do máy chấm phần kết luận (có thuộc F⁺ không, tập khóa, dạng chuẩn). Câu RBTV / SQL tự chấm bằng cách tick các ý đạt theo gợi ý chia điểm.
- **Gen đề**: cùng một mã luôn ra cùng một đề, nên gửi mã cho bạn bè là làm chung được một đề. Câu hỏi lấy từ đề thật các năm cộng câu tự soạn; mọi lời giải SQL đều đã chạy thật trên SQL Server. Riêng bài phụ thuộc hàm của đề lý thuyết được sinh ngẫu nhiên.
- Tiến độ lưu trong `localStorage` của trình duyệt (khóa `csdlck.v1`), không gửi đi đâu. Nút “Xóa tiến độ” ở mục Thống kê xóa hết tiến độ nhưng giữ chế độ sáng/tối.

## Cấu trúc thư mục

```
on-thi-thuc-hanh-csdl/
├── index.html, ly-thuyet.html, dang-bai.html, de-ly-thuyet.html
├── thuc-hanh.html, de-thi.html, de-thuc-hanh.html, luyen-tap.html
├── assets/
│   ├── style.css       # giao diện (sáng / tối)
│   ├── shell.js        # thanh menu chung, nút sáng/tối
│   ├── app.js          # tô màu SQL, nút copy, mục lục, các mô phỏng
│   ├── data.js         # dữ liệu CSDL QLCF cho mô phỏng
│   ├── fd.js, fd-ui.js # thuật toán phụ thuộc hàm (bao đóng, khóa, dạng chuẩn) + phần trình bày từng bước
│   ├── quiz-data.js    # 225 câu trắc nghiệm
│   ├── exams-lt.js     # đề lý thuyết các năm + lời giải
│   ├── exams-th.js     # đề thực hành các năm + lời giải
│   ├── bank-gen.js     # kho câu cho gen đề
│   └── practice.js     # trang luyện tập: gen đề, thi thử, chấm điểm
└── sql/
    ├── QLCF_DeTongHop_LoiGiai.sql  # lời giải đề tổng hợp QLCF
    ├── th_*.sql                    # 11 file lời giải đề thực hành các năm
    └── lt_*.sql                    # 6 file lược đồ + dữ liệu mẫu để tự chạy câu SQL phần lý thuyết
```

File `lt_*.sql`:

| File | CSDL tạo ra | Dùng cho |
|---|---|---|
| `lt_benhvien.sql` | `LT_BENHVIEN` | Đề lý thuyết 2020-2021 (bệnh án điện tử) |
| `lt_canho.sql` | `LT_CANHO` | Đề lý thuyết 2022-2023 (bán căn hộ trả góp) |
| `lt_nckh.sql` | `LT_NCKH` | Đề lý thuyết 2023-2024 (nghiên cứu khoa học) |
| `lt_datve.sql` | `LT_DATVE` | Đề lý thuyết 2024-2025 (đặt vé máy bay) |
| `lt_thetk.sql` | `LT_THETK` | Câu “thẻ tài khoản” trong gen đề lý thuyết (đề HK1 2017-2018) |
| `lt_qlda.sql` | `LT_QLDA` | Ví dụ SQL Chương 4 trên trang học theo chương (dữ liệu slide) |

Dữ liệu mẫu do người soạn tự tạo (riêng `lt_qlda.sql` lấy đúng theo slide), có sẵn các trường hợp biên (hòa nhau, NULL, không tham gia…) để kiểm lời giải; lời giải SQL nằm trên web.

## Xem trên máy

Mở thẳng `index.html` bằng Chrome / Edge / Firefox (nhấp đúp là được).

## Đưa lên GitHub Pages

1. Đẩy thư mục này lên một repository GitHub để **Public**.
2. Trên GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, chọn nhánh và thư mục `/ (root)`, bấm **Save**.
3. Đợi 1–2 phút, trang sẽ có ở `https://<tai-khoan>.github.io/<ten-repo>/`.

## Chạy file .sql

- Mở file trong `sql/` bằng SQL Server Management Studio (SSMS) → **Execute (F5)**. Mỗi file tự tạo CSDL của đề.
- File QLCF: chạy lần 2 thì bỏ comment 2 dòng `USE master; DROP DATABASE QLCF;` ở đầu file để xóa CSDL cũ.
- File `lt_*.sql`: chỉ tạo bảng và dữ liệu mẫu, rồi bạn tự dán câu SQL trên web vào chạy. Chạy lại thì xóa CSDL cũ trước (`USE master; DROP DATABASE LT_...;`).
- Đã chạy thử trên SQL Server 2025 (Developer), không có lỗi.

## Lưu ý

- Đề thi thuộc Khoa Hệ thống Thông tin – Trường ĐH Công nghệ Thông tin, ĐHQG-HCM. **Lời giải và gợi ý chia điểm là tham khảo do người soạn tự làm, không phải đáp án hay barem chính thức.**
- Nội dung soạn từ slide bài giảng Chương 1–6, các buổi thực hành, slide Trigger và đề thi các năm; không kèm file PDF gốc.
- Mô phỏng ở trang bài học dùng dữ liệu QLCF ở trạng thái **sau Câu 4** của đề tổng hợp.
- Các cột tính theo `GETDATE()` (tuổi, số năm làm việc…) trong kết quả mẫu được chạy ngày 07/12/2026; chạy ngày khác sẽ ra số khác, đó là bình thường.
