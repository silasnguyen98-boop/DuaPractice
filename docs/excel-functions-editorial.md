# Biên tập hướng dẫn Excel Functions theo từng bài

Phản hồi: hướng dẫn trước có quá nhiều mục chung, khiến mỗi bài trông như điền cùng một mẫu.

Đã viết lại phần hướng dẫn chính của toàn bộ 52 bài. Nội dung đi thẳng vào tình huống cụ thể: nhìn cột mã đơn để hiểu COUNTA; bảng đúng/sai cho OR; bảng vai trò các vùng của XLOOKUP; giải thích vị trí trong vùng với XMATCH; tách INDEX–MATCH và công thức dự án dài thành từng phép tính có thể thử riêng. Bài đơn giản chỉ có vài đoạn cần thiết; không bắt mọi bài phải có cùng số bước hoặc cùng bộ mục tiêu/dữ liệu/lỗi/kết luận.

Renderer hỗ trợ đoạn văn, bảng đối chiếu, sơ đồ chữ, ví dụ công thức, ghi chú và danh sách bước khi bài cần. Không xoay vòng hoặc đổi tên các nhãn chung để tạo cảm giác khác nhau. Phần kiến thức và ví dụ dùng chung của bài học được đưa vào mục giải thích thêm có thể tự mở. Không lặp chúng ở đầu mọi bài thực hành.

Hướng dẫn nhập môn chỉ hiện ở bài đầu. Các trường hướng dẫn cũ còn được giữ trong JSON để tương thích với tab trình duyệt đang dùng phiên bản trước; renderer mới ưu tiên bài đã biên tập. Python × Excel không đổi nội dung. ID, starter, lời giải, expected và cách chấm của cả 52 bài Excel giữ nguyên.

Nguồn: `server/excel-functions-lab.json`, `src/ExcelBeginnerGuide.tsx`, `src/ExcelPractice.tsx`, `src/ExcelPractice.css`.

Xác minh: build TypeScript/Vite đạt; 10 tests về lời giải, ví dụ tham chiếu, truy cập admin và gợi ý hàm đạt. Đối chiếu giữ nguyên toàn bộ ID, starter, lời giải và expected của 52 bài. QA browser đạt các bài thuộc 8 phần, bảng OR, phép thử từng phần của INDEX–MATCH, phần giải thích thêm đóng/mở, không lặp hướng dẫn nhập môn sau bài đầu, chấm công thức, 320/390px, Python fallback và chặn học viên. Log `/tmp/excel-editorial-tests.log`, `/tmp/excel-editorial-browser.log`.

## Production — 15/11/2026

Đã phát hành web `dua-datalab:excel-editorial-20261115` (`de89afe2becb`) và auth `dua-datalab-auth:excel-editorial-20261115` (`8b5ad00d1c59`), cùng tag production. Auth chỉ thay `server/excel-functions-lab.json` trên bản beginner; web kế thừa bản beginner với 50 tệp build mới/cập nhật. Gói `/tmp/excel-editorial-release-20261115`, manifest SHA256 khớp toàn bộ các tệp trong container.

Web/auth healthy, nginx config hợp lệ, health public OK. Entry public `/assets/index-0EobR_hz.js`, HTML và asset lớp khớp gói; API nội dung hai lớp tiếp tục trả 401 khi chưa đăng nhập. Browser QA qua asset production đạt các bài thuộc cả 8 phần, bảng OR, các bước INDEX–MATCH, đọc thêm tùy chọn, chấm công thức, 320/390px, Python fallback và chặn học viên. API tài khoản/tiến độ dùng fixture, không ghi vào tài khoản thật. Log `/tmp/excel-editorial-release-20261115/public-ui.log`.

Backup SQLite `/data/backups/before-excel-editorial-20261115.sqlite`; không đổi schema, catalog, ID bài hoặc dữ liệu tiến độ. Giữ rollback `dua-datalab:before-excel-editorial-20261115`, `dua-datalab-auth:before-excel-editorial-20261115`. Khi rollback chỉ quay lui image, không tự khôi phục DB sau giao dịch mới.
