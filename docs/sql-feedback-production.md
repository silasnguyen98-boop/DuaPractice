# Cập nhật tài liệu và kiểm tra SQL — 04/11/2026

- Tài liệu SQL vỡ lòng: đưa link Google Drive có sẵn trong bài Tài liệu vào tài nguyên chung của khóa, hiển thị dưới mỗi bài cho người đã có quyền học. Chưa kiểm tra nội dung thư mục Drive.
- Gợi ý trong trình soạn SQL Server dùng dialect MSSQL thay SQLite; không chèn backtick gây lỗi SQL Server. Code cũ có backtick được hướng dẫn đổi sang ngoặc vuông khi gặp lỗi cú pháp.
- Kết quả kiểm tra ghi “Kiểm tra”, giải thích việc dùng nhiều bộ dữ liệu, hiển thị phản hồi sai cột, số dòng, giá trị hoặc yêu cầu đối tượng ngay trong từng mục.

Kiểm chứng: build production; 4 tests E-learning bằng Node 24 trong container tạm; chạy đáp án và truy vấn sai cột trên SQL Server sandbox; browser kiểm tra gợi ý cột qua alias và phản hồi hiển thị (API giả lập, không ghi dữ liệu tài khoản).

Image phát hành: `dua-datalab:sql-feedback-20261104`, `dua-datalab-auth:sql-feedback-20261104`. Image quay lui: `dua-datalab:before-sql-feedback-20261104`, `dua-datalab-auth:before-sql-feedback-20261104`. Auth kế thừa production và chỉ thay `sql-advanced-runner.mjs`, `elearning-content.json`; web bổ sung bundle mới và giữ assets cũ cho các trang còn mở. Không đổi schema hoặc khôi phục database.

Triển khai hoàn tất: web, auth và SQL sandbox healthy; `/health`, `/api/health` qua `https://duaedu.net` thành công. Hash hai file auth và `index.html` khớp bản phát hành; HTML công khai trỏ đúng bundle mới. Giữ `ZOOM_ENROLLMENT_MAIL_ENABLED=true`.

Kiểm tra browser trên domain dùng API giả lập không có cookie thật nên Nginx từ chối tải bundle SqlLab (401), đúng cơ chế bảo vệ hiện có. Để kiểm tra giao diện mà không tạo phiên tài khoản, lấy đúng bundle từ container production và phục vụ riêng request đó trong trình duyệt kiểm thử; các asset khác vẫn tải qua domain. Đây không phải kiểm thử đăng nhập end-to-end bằng tài khoản thật.
