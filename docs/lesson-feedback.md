# Đánh giá mức độ dễ hiểu của bài tự học

Áp dụng các bài `theory/`, qua component dùng chung `TheoryProgress`. Hoàn thành ghi tiến độ trước, giữ nguyên bài hiện tại và hiện khung đánh giá 1-5 sao. Người học có thể góp ý tối đa 2.000 ký tự, chọn lý do khi đánh giá 1-3 sao, bấm “Gửi & sang bài tiếp” hoặc “Bỏ qua” để học tiếp. Chỉ chuyển bài khi gửi thành công; nếu lỗi thì giữ nguyên nội dung đang góp ý. Bài cuối dùng nút “Gửi đánh giá”. Đánh giá là tùy chọn, không ảnh hưởng hoàn thành hay XP. Không dùng popup. Bài cuối không tự chuyển trang. Người đã đánh giá có thể sửa; bỏ qua được nhớ trong phiên trình duyệt và có nút mở lại.

`GET/POST /api/learning/lesson-feedback` chỉ đọc/ghi đánh giá của người đang đăng nhập. POST xác nhận mã khóa/bài thuộc danh mục tự học và tiến độ đã hoàn thành trên server. Tiến độ chưa đồng bộ trả 409, giữ bản nháp của form để gửi lại. Mỗi user/course/lesson có một bản ghi duy nhất trong SQLite `lesson_feedback`; thay đổi đưa trạng thái về `new`.

Admin mở `/admin?tab=lesson-feedback`. `GET /api/admin/lesson-feedback` có phân trang 20 dòng, lọc `status=new|resolved`, `course`, `low=true` (1-3 sao), điểm trung bình theo bộ lọc. `PATCH` cập nhật trạng thái và ghi người/thời điểm xử lý. Nội dung hiển thị dưới dạng văn bản; chỉ admin được đọc danh sách và xử lý.

Chỉ lần đầu một đánh giá có góp ý bằng chữ hoặc tag `Lỗi kỹ thuật` mới tạo thông báo audience admin. Đánh giá chỉ có sao, hoặc lý do khác không kèm chữ, chỉ nằm trong dashboard. Không tạo tin nhắn riêng; sửa đi sửa lại không tạo thêm thông báo. Các thông báo gửi theo cơ chế notification/push hiện có.

Kiểm tra: `server/lesson-feedback.test.mjs` (Node 24) và `tests/lesson-feedback.spec.ts` (Playwright). Cần cập nhật cả frontend và backend khi triển khai; bảng được tạo tự động khi auth server khởi động.

## Tổng hợp đánh giá và hàng chờ góp ý

Mặc định API admin `view=feedback` chỉ trả các bản ghi có nội dung góp ý, lý do đã chọn hoặc đánh giá 1-3 sao. Lượt 4-5 sao trống không nằm trong hàng chờ và không cần đánh dấu đã xử lý. Không xóa những lượt này: tất cả vẫn được tính trong thống kê.

`summary` gồm tổng lượt, điểm trung bình, số lượt chỉ chấm sao và điểm trung bình của chúng, số góp ý mới cần xem, phân bố 1-5 sao. Các số tổng hợp theo lớp đã chọn, không thay đổi theo bộ lọc trạng thái của hàng chờ. `view=summary` phân trang thống kê theo từng bài, có số lượt, điểm trung bình, lượt 1-3 sao và số lượng/điểm trung bình của lượt chỉ chấm sao. Backend tổng hợp trên toàn bộ dữ liệu phù hợp, không tính trung bình từ 20 dòng trang hiện tại.

Trang admin dùng thẻ tổng quan, danh sách góp ý ưu tiên lỗi kỹ thuật và chế độ xem “Điểm theo bài học”. Góp ý 5 sao có nội dung vẫn hiện để xử lý. Đánh giá chỉ có sao không phát sinh thông báo admin; góp ý bằng chữ hoặc tag lỗi kỹ thuật giữ chính sách một thông báo mỗi bản ghi.

Bản build xem thử admin có thể chạy với `LOCAL_PREVIEW_ADMIN=1`, `LOCAL_PREVIEW_FEEDBACK=1`, `LOCAL_PREVIEW_PORT=3002` trong script `preview-course-local.mjs`. Dữ liệu minh họa nằm trong RAM, không lấy từ production và không phải đánh giá của học viên thật.

## Triển khai 05/11/2026

Đã triển khai web và auth tại `https://duaedu.net`, image `dua-datalab:feedback-dark-20261105` và `dua-datalab-auth:feedback-dark-20261105`. Bản này gồm dashboard tổng hợp phản hồi và sửa tương phản dark mode trong thực hành. Script preview và dữ liệu minh họa không chạy trên production.

Quay lui bằng image `dua-datalab:before-feedback-dark-20261105` và `dua-datalab-auth:before-feedback-dark-20261105`; backend quay lui được dựng từ mã server sao lưu trực tiếp từ container trước cập nhật. Snapshot SQLite nhất quán lưu trong `/data/backups/` trước thay container. Giữ nguyên volume dữ liệu và SQL sandbox.

Xác nhận: 4 kiểm thử backend phản hồi, 7 kiểm thử giao diện phản hồi đạt; build production thành công. Sau triển khai web/auth healthy, health và API session hoạt động, Chromium nhận CSS sửa dark mode trên domain production mà không có lỗi JavaScript. Kiểm tra trình duyệt production dùng trạng thái chưa đăng nhập; không tạo tài khoản hoặc phản hồi thử trong dữ liệu thật.
