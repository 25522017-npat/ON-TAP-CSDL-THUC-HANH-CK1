# SQL trực quan – Ôn thi thực hành Cơ sở dữ liệu

Xem trực tuyến (sau khi bật GitHub Pages): https://25522017-npat.github.io/ON-TAP-CSDL-THUC-HANH-CK1/

Trang web tĩnh (HTML + CSS + JavaScript thuần, không cần cài gì, chạy offline) để ôn thi thực hành CSDL trên **SQL Server**:

- **`index.html` – Bài học**: 17 phần từ DDL, ràng buộc, DML, SELECT, hàm, JOIN, truy vấn lồng, tập hợp, GROUP BY, dạng “nhiều nhất”, phép chia, trigger, T-SQL tới Chương 6 (phụ thuộc hàm, khóa, dạng chuẩn) và mẹo làm bài thi. Có **16 mô phỏng** bấm thử được (thứ tự thực thi SELECT, các loại JOIN, NOT IN gặp NULL, GROUP BY, phép chia, bảng inserted/deleted của trigger, máy tính bao đóng – tìm khóa – dạng chuẩn…).
- **`de-thi.html` – Đề tổng hợp**: 1 đề “Quản lý quán cà phê” (QLCF) gồm 66 câu dùng hết các lệnh/hàm đã học, mỗi câu có lời giải, giải thích và **kết quả chạy thật** trên SQL Server. Cuối trang có bảng tra “lệnh → câu”.
- **`sql/QLCF_DeTongHop_LoiGiai.sql`**: toàn bộ lời giải trong 1 file, mở bằng SSMS và nhấn F5 là chạy từ đầu đến cuối.

## Cấu trúc thư mục

```
on-thi-thuc-hanh-csdl/
├── index.html                      # trang bài học
├── de-thi.html                     # đề tổng hợp + lời giải
├── assets/
│   ├── style.css                   # giao diện (sáng / tối)
│   ├── app.js                      # tô màu SQL, nút copy, mục lục, các mô phỏng
│   └── data.js                     # dữ liệu CSDL QLCF dùng cho mô phỏng
└── sql/
    └── QLCF_DeTongHop_LoiGiai.sql  # file lời giải chạy được
```

## Xem trên máy

Mở thẳng `index.html` bằng Chrome / Edge / Firefox (nhấp đúp là được).

## Đưa lên GitHub Pages

1. Tạo repository mới trên github.com (ví dụ `on-thi-thuc-hanh-csdl`), để **Public**, không tick thêm README.
2. Mở terminal trong thư mục này rồi chạy (thay `<tai-khoan>` bằng tên GitHub của bạn):

   ```bash
   git init
   git add .
   git commit -m "Trang on thi thuc hanh CSDL"
   git branch -M main
   git remote add origin https://github.com/<tai-khoan>/on-thi-thuc-hanh-csdl.git
   git push -u origin main
   ```

3. Trên GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, chọn nhánh `main`, thư mục `/ (root)`, bấm **Save**.
4. Đợi 1–2 phút, trang sẽ có ở `https://<tai-khoan>.github.io/on-thi-thuc-hanh-csdl/`.

## Chạy file .sql

- Mở `sql/QLCF_DeTongHop_LoiGiai.sql` bằng SQL Server Management Studio (SSMS) → **Execute (F5)**. File tự tạo CSDL `QLCF`.
- Chạy lần 2 thì bỏ comment 2 dòng `USE master; DROP DATABASE QLCF;` ở đầu file để xóa CSDL cũ.
- Đã chạy thử trọn file trên SQL Server 2025 (Developer), không có lỗi.

## Lưu ý

- Mô phỏng dùng dữ liệu QLCF ở trạng thái **sau Câu 4** của đề (TongTien, DiemTL, LoaiKH đã được tính).
- Các cột tính theo `GETDATE()` (tuổi, số năm làm việc…) trong kết quả mẫu được chạy ngày 07/12/2026 – bạn chạy ngày khác sẽ ra số khác, đó là bình thường.
- Tài liệu ôn tập tự soạn dựa trên các buổi thực hành, slide Trigger, Chương 6 và đề thi các năm; không kèm file PDF gốc.
